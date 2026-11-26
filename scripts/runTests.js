import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from '../backend/node_modules/jsonwebtoken/index.js';
import app from '../backend/server.js';
import { connectDB } from '../backend/config/db.js';
import doctorModel from '../backend/models/doctorModel.js';
import userModel from '../backend/models/userModel.js';
import appointmentModel from '../backend/models/appointmentModel.js';
import { seedDoctors } from './seedDoctors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_PORT = 4998;
let serverInstance = null;
const BASE_URL = `http://localhost:${TEST_PORT}`;

// Helper HTTP request function supporting JSON and raw buffers
const request = ({ method = 'GET', path = '/', headers = {}, body = null }) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        ...headers,
      },
    };

    if (body && !headers['Content-Type']) {
      options.headers['Content-Type'] = 'application/json';
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, headers: res.headers, body: json });
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      if (Buffer.isBuffer(body)) {
        req.write(body);
      } else if (typeof body === 'string') {
        req.write(body);
      } else {
        req.write(JSON.stringify(body));
      }
    }
    req.end();
  });
};

// Build a real minimal 200x200 JPEG buffer with valid SOI and SOF0 markers
function createTestJpegBuffer() {
  const buf = Buffer.alloc(300);
  buf[0] = 0xff; buf[1] = 0xd8; buf[2] = 0xff; buf[3] = 0xe0; // SOI + APP0
  buf[4] = 0x00; buf[5] = 0x10; // length 16
  buf.write('JFIF\0', 6);
  buf[11] = 0x01; buf[12] = 0x01; buf[13] = 0x00;
  buf[14] = 0x00; buf[15] = 0x01; buf[16] = 0x00; buf[17] = 0x01;
  buf[18] = 0x00; buf[19] = 0x00;
  // SOF0 marker: 0xFF, 0xC0
  buf[20] = 0xff; buf[21] = 0xc0;
  buf[22] = 0x00; buf[23] = 0x11; // length 17
  buf[24] = 0x08; // 8-bit precision
  buf.writeUInt16BE(200, 25); // height = 200
  buf.writeUInt16BE(200, 27); // width = 200
  buf[29] = 0x03; // 3 components
  // fill the rest with dummy image stream bytes + EOI
  buf[298] = 0xff; buf[299] = 0xd9; // EOI
  return buf;
}

// Helper to construct multipart payload
function buildMultipartBody(fields, fileField, filename, fileBuffer) {
  const boundary = `----WebKitFormBoundary${Date.now()}`;
  const parts = [];

  for (const [key, val] of Object.entries(fields)) {
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${val}\r\n`
      )
    );
  }

  parts.push(
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${fileField}"; filename="${filename}"\r\nContent-Type: image/jpeg\r\n\r\n`
    )
  );
  parts.push(fileBuffer);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));

  const totalBody = Buffer.concat(parts);
  const contentType = `multipart/form-data; boundary=${boundary}`;
  return { totalBody, contentType };
}

const results = [];

const record = (id, category, description, passed, reason = '') => {
  results.push({ id, category, description, passed, reason });
  const statusStr = passed ? 'PASS' : 'FAIL';
  console.log(`[${statusStr}] ${id}: ${description} ${reason ? `(${reason})` : ''}`);
};

async function runTestSuite() {
  console.log('\n========================================================================');
  console.log('              MED.HELP 32-POINT AUTOMATED TEST SUITE                   ');
  console.log('========================================================================\n');

  // Step 1: Connect to database & seed initial catalog
  await connectDB();
  await seedDoctors();

  serverInstance = app.listen(TEST_PORT, () => {});

  const testUserEmail = `patient_test_${Date.now()}@example.com`;
  const testUserPassword = 'SecurePassword123!';
  let userToken = '';
  let secondUserToken = '';
  let doctorToken = '';
  let secondDoctorToken = '';
  let adminToken = '';
  let targetDocId = '';
  let secondDocId = '';
  let bookedAppointmentId = '';
  let secondAppointmentId = '';
  const newDoctorEmail = `newdoc_${Date.now()}@medhelpdemo.com`;
  const newDoctorPassword = 'NewDoctorPassword123!';

  // Confirm seed loads 15 doctors
  const doctorsInDb = await doctorModel.find({});
  const anyDoc = doctorsInDb.find((d) => d.speciality === 'General physician') || doctorsInDb[0];
  targetDocId = anyDoc._id.toString();

  const anotherDoc = doctorsInDb.find((d) => d._id.toString() !== targetDocId);
  secondDocId = anotherDoc._id.toString();

  // Future dates for clean bookings
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 3);
  const futureDateStr = `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(2, '0')}-${String(futureDate.getDate()).padStart(2, '0')}`;
  const futureSlotTime = '11:00 AM';
  const alternativeSlotTime = '02:30 PM';

  try {
    // T01: Seed Verification (15 doctors seeded in DB)
    record('T01', 'Seed/DB', 'Database seeded with exactly 15 doctors on startup', doctorsInDb.length === 15);

    // T02: Register new user with valid credentials
    const r1 = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: 'Alice Test Patient', email: testUserEmail, password: testUserPassword },
    });
    const t02Pass = r1.status === 201 && r1.body.success && typeof r1.body.token === 'string';
    if (t02Pass) userToken = r1.body.token;
    record('T02', 'Auth', 'Register new user with valid credentials', t02Pass);

    // Register second user for cross-user security checks
    const rSecondUser = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: 'Bob Second Patient', email: `bob_${Date.now()}@example.com`, password: testUserPassword },
    });
    secondUserToken = rSecondUser.body.token;

    // T03: Register duplicate email
    const r2 = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: 'Duplicate User', email: testUserEmail, password: testUserPassword },
    });
    record('T03', 'Auth', 'Register user with duplicate email rejected with 400', r2.status === 400 && !r2.body.success);

    // T03B: Register with invalid email format rejected (400)
    const rInvalidEmail = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: 'Bad Email', email: 'not-an-email', password: testUserPassword },
    });
    record('T03B', 'Validation', 'Register user with invalid email format rejected (400)', rInvalidEmail.status === 400);

    // T03C: Register with missing required fields rejected (400)
    const rMissingFields = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: '', email: '', password: '' },
    });
    record('T03C', 'Validation', 'Register user with missing fields rejected (400)', rMissingFields.status === 400);

    // T04: Register weak password (<8 chars)
    const r3 = await request({
      method: 'POST',
      path: '/api/user/register',
      body: { name: 'Weak Pass', email: `weak_${Date.now()}@example.com`, password: '123' },
    });
    record('T04', 'Auth', 'Register user with weak password (<8 chars)', r3.status === 400 && !r3.body.success);

    // T05: Login user with correct credentials
    const r4 = await request({
      method: 'POST',
      path: '/api/user/login',
      body: { email: testUserEmail, password: testUserPassword },
    });
    record('T05', 'Auth', 'Login user with correct credentials', r4.status === 200 && r4.body.success && !!r4.body.token);

    // T06: Login user with incorrect password
    const r5 = await request({
      method: 'POST',
      path: '/api/user/login',
      body: { email: testUserEmail, password: 'WrongPassword999' },
    });
    record('T06', 'Auth', 'Login user with incorrect password (rejected 401)', r5.status === 401 && !r5.body.success);

    // T07: Doctor login with seeded credentials
    const r6 = await request({
      method: 'POST',
      path: '/api/doctor/login',
      body: { email: anyDoc.email, password: 'doctor123' },
    });
    const t07Pass = r6.status === 200 && r6.body.success && !!r6.body.token;
    if (t07Pass) doctorToken = r6.body.token;
    record('T07', 'Auth', 'Doctor login with seeded credentials', t07Pass);

    // Login second doctor
    const rDoc2 = await request({
      method: 'POST',
      path: '/api/doctor/login',
      body: { email: anotherDoc.email, password: 'doctor123' },
    });
    secondDoctorToken = rDoc2.body.token;

    // T08: Admin login with environment credentials
    const r7 = await request({
      method: 'POST',
      path: '/api/admin/login',
      body: { email: process.env.ADMIN_EMAIL || 'admin@medhelp.com', password: process.env.ADMIN_PASSWORD || 'admin12345' },
    });
    const t08Pass = r7.status === 200 && r7.body.success && !!r7.body.token;
    if (t08Pass) adminToken = r7.body.token;
    record('T08', 'Auth', 'Admin login with environment credentials', t08Pass);

    // T09: Password hash excluded from user profile API
    const r8 = await request({
      method: 'GET',
      path: '/api/user/get-profile',
      headers: { token: userToken },
    });
    const t09Pass = r8.status === 200 && r8.body.userData && r8.body.userData.password === undefined;
    record('T09', 'Security', 'Verify password hash excluded from user profile API', t09Pass);

    // T10: Password hash excluded from doctor profile API
    const r9 = await request({
      method: 'GET',
      path: '/api/doctor/profile',
      headers: { dtoken: doctorToken },
    });
    const t10Pass = r9.status === 200 && r9.body.profileData && r9.body.profileData.password === undefined;
    record('T10', 'Security', 'Verify password hash excluded from doctor profile API', t10Pass);

    // T11: Password hash excluded from public doctor list API
    const r10 = await request({
      method: 'GET',
      path: '/api/doctor/list',
    });
    const t11Pass = r10.status === 200 && Array.isArray(r10.body.doctors) && r10.body.doctors.every((d) => d.password === undefined);
    record('T11', 'Security', 'Verify password hash excluded from doctor list API', t11Pass);

    // T12: Role Isolation: Patient token rejected on admin route (401)
    const r11 = await request({
      method: 'GET',
      path: '/api/admin/all-doctors',
      headers: { atoken: userToken },
    });
    record('T12', 'RBAC', 'Patient token rejected on admin route (401)', r11.status === 401);

    // T13: Role Isolation: Doctor token rejected on user private route (401)
    const r12 = await request({
      method: 'GET',
      path: '/api/user/appointments',
      headers: { token: doctorToken },
    });
    record('T13', 'RBAC', 'Doctor token rejected on user private route (401)', r12.status === 401);

    // T13B: Role Isolation: Admin token rejected on user private route (401)
    const rAdminOnUser = await request({
      method: 'GET',
      path: '/api/user/get-profile',
      headers: { token: adminToken },
    });
    record('T13B', 'RBAC', 'Admin token rejected on patient route (401)', rAdminOnUser.status === 401);

    // T13C: Role Isolation: Doctor token rejected on admin route (401)
    const rDoctorOnAdmin = await request({
      method: 'GET',
      path: '/api/admin/dashboard',
      headers: { atoken: doctorToken },
    });
    record('T13C', 'RBAC', 'Doctor token rejected on admin dashboard route (401)', rDoctorOnAdmin.status === 401);

    // T14: Request with forged / malformed JWT token returns 401
    const r13 = await request({
      method: 'GET',
      path: '/api/user/get-profile',
      headers: { token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature' },
    });
    record('T14', 'RBAC', 'Request with forged/malformed JWT token returns 401', r13.status === 401);

    // T14B: Fake or expired token rejected on patient get-profile route (401)
    const rFakeToken = await request({
      method: 'GET',
      path: '/api/user/get-profile',
      headers: { token: 'fake_or_tampered_token' },
    });
    record('T14B', 'RBAC', 'Fake or tampered token rejected on patient profile route (401)', rFakeToken.status === 401);

    // T15A: Add doctor without address fields rejected (400)
    const testImgBuffer = createTestJpegBuffer();
    const { totalBody: invalidBody, contentType: invalidType } = buildMultipartBody(
      {
        name: 'Dr. Incomplete Address',
        email: 'incomplete.addr@medhelpdemo.com',
        password: 'password123',
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Testing address validation.',
        fees: '500',
      },
      'image',
      'test.jpg',
      testImgBuffer
    );
    const rAddInvalid = await request({
      method: 'POST',
      path: '/api/admin/add-doctor',
      headers: { atoken: adminToken, 'Content-Type': invalidType },
      body: invalidBody,
    });
    record('T15A', 'Validation', 'Add doctor without address fields rejected with 400', rAddInvalid.status === 400);

    // T15: Add doctor with real multipart image upload and full address
    const { totalBody, contentType } = buildMultipartBody(
      {
        name: 'Dr. Neha Verma',
        email: newDoctorEmail,
        password: newDoctorPassword,
        speciality: 'Dermatologist',
        degree: 'MBBS, MD',
        experience: '4 Years',
        about: 'Dr. Neha Verma specializes in clinical and cosmetic dermatology.',
        fees: '850',
        clinicName: 'Skin & Aesthetics Center',
        line1: '101 Health Tower',
        area: 'Vasant Vihar',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110057',
      },
      'image',
      'neha-verma.jpg',
      testImgBuffer
    );
    const rAddDoc = await request({
      method: 'POST',
      path: '/api/admin/add-doctor',
      headers: { atoken: adminToken, 'Content-Type': contentType },
      body: totalBody,
    });
    const t15Pass = rAddDoc.status === 201 && rAddDoc.body.success;
    record('T15', 'Admin Flow', 'Add doctor with multipart photo upload & address succeeds (201)', t15Pass);

    // T15B: Doctor APIs return address object with mapQuery & fullAddress
    const rDocList = await request({
      method: 'GET',
      path: '/api/doctor/list',
    });
    const t15BPass =
      rDocList.status === 200 &&
      Array.isArray(rDocList.body.doctors) &&
      rDocList.body.doctors.length > 0 &&
      rDocList.body.doctors.every(
        (d) =>
          d.address &&
          d.address.clinicName &&
          d.address.city &&
          d.address.fullAddress &&
          d.address.mapQuery
      );
    record('T15B', 'API', 'Doctor catalog API returns full address object & mapQuery', t15BPass);

    // T16: New doctor can log in with their credentials
    const rNewDocLogin = await request({
      method: 'POST',
      path: '/api/doctor/login',
      body: { email: newDoctorEmail, password: newDoctorPassword },
    });
    const t16Pass = rNewDocLogin.status === 200 && rNewDocLogin.body.success && !!rNewDocLogin.body.token;
    record('T16', 'Auth', 'Newly added doctor logs in successfully with new credentials', t16Pass);

    // T17: Patient books available future slot
    const r14 = await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: userToken },
      body: { docId: targetDocId, slotDate: futureDateStr, slotTime: futureSlotTime },
    });
    const t17Pass = r14.status === 201 && r14.body.success;
    record('T17', 'Booking', 'Patient books available future slot', t17Pass);

    // Retrieve appointment ID and verify address snapshot
    const rList = await request({
      method: 'GET',
      path: '/api/user/appointments',
      headers: { token: userToken },
    });
    let t17BPass = false;
    if (rList.body.appointments && rList.body.appointments.length > 0) {
      const appt = rList.body.appointments[0];
      bookedAppointmentId = appt._id;
      t17BPass = Boolean(
        appt.docAddress?.clinicName &&
        appt.docAddress?.fullAddress &&
        appt.docAddress?.mapQuery &&
        appt.docData?.address?.clinicName
      );
    }
    record('T17B', 'Snapshot', 'Appointment record preserves immutable doctor address snapshot', t17BPass);

    // T17C: Doctor updates their practice address via profile API
    const rUpdateDocAddr = await request({
      method: 'POST',
      path: '/api/doctor/update-profile',
      headers: { dtoken: doctorToken },
      body: {
        clinicName: 'Updated Specialist Medical Center',
        line1: 'Tower B, Suite 405',
        area: 'Saket District',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110017',
      },
    });
    const t17CPass =
      rUpdateDocAddr.status === 200 &&
      rUpdateDocAddr.body.doctor?.address?.clinicName === 'Updated Specialist Medical Center' &&
      rUpdateDocAddr.body.doctor?.address?.mapQuery?.includes('Updated Specialist Medical Center');
    record('T17C', 'Doctor Flow', 'Doctor updates address; fullAddress & mapQuery re-computed automatically', t17CPass);

    // T18: Patient attempts to book already booked slot (Double booking rejection)
    const r15 = await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: secondUserToken },
      body: { docId: targetDocId, slotDate: futureDateStr, slotTime: futureSlotTime },
    });
    record('T18', 'Booking', 'Patient attempts to book already booked slot returns 409 Conflict', r15.status === 409);

    // T19: Concurrency: Simultaneous parallel booking requests for identical slot
    const parallelSlotTime = '04:00 PM';
    const [p1, p2] = await Promise.all([
      request({
        method: 'POST',
        path: '/api/user/book-appointment',
        headers: { token: userToken },
        body: { docId: targetDocId, slotDate: futureDateStr, slotTime: parallelSlotTime },
      }),
      request({
        method: 'POST',
        path: '/api/user/book-appointment',
        headers: { token: secondUserToken },
        body: { docId: targetDocId, slotDate: futureDateStr, slotTime: parallelSlotTime },
      }),
    ]);
    const statuses = [p1.status, p2.status].sort();
    const t19Pass = statuses[0] === 201 && statuses[1] === 409;
    record('T19', 'Concurrency', 'Simultaneous parallel booking requests (exactly one 201, one 409)', t19Pass);

    // T20: Attempt to book slot for unavailable doctor
    await doctorModel.findByIdAndUpdate(targetDocId, { available: false });
    const r17 = await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: userToken },
      body: { docId: targetDocId, slotDate: futureDateStr, slotTime: alternativeSlotTime },
    });
    record('T20', 'Booking', 'Booking slot for unavailable doctor rejected (400)', r17.status === 400);
    await doctorModel.findByIdAndUpdate(targetDocId, { available: true });

    // T21: Slot picker respects >1 hour future rule for today
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const pastSlotTime = '08:00 AM';
    const r18 = await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: userToken },
      body: { docId: targetDocId, slotDate: todayStr, slotTime: pastSlotTime },
    });
    record('T21', 'Booking', 'Immediate or past slot for today rejected with 400', r18.status === 400);

    // Book another appointment for payment / cancel testing
    await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: userToken },
      body: { docId: targetDocId, slotDate: futureDateStr, slotTime: alternativeSlotTime },
    });
    const rList2 = await request({
      method: 'GET',
      path: '/api/user/appointments',
      headers: { token: userToken },
    });
    secondAppointmentId = rList2.body.appointments[0]._id;

    // T22: Patient cancels owned appointment
    const r19 = await request({
      method: 'POST',
      path: '/api/user/cancel-appointment',
      headers: { token: userToken },
      body: { appointmentId: bookedAppointmentId },
    });
    record('T22', 'Cancellation', 'Patient cancels owned appointment', r19.status === 200 && r19.body.success);

    // T23: Cancellation releases slot from doctor slots_booked map
    const updatedDoc = await doctorModel.findById(targetDocId);
    let bookedArray = [];
    if (updatedDoc.slots_booked) {
      bookedArray = updatedDoc.slots_booked.get
        ? updatedDoc.slots_booked.get(futureDateStr) || []
        : updatedDoc.slots_booked[futureDateStr] || [];
    }
    const slotReleased = !bookedArray.includes(futureSlotTime);
    record('T23', 'Cancellation', 'Cancellation releases slot from doctor slots_booked map', slotReleased);

    // T24: Re-booking a previously cancelled slot
    const r21 = await request({
      method: 'POST',
      path: '/api/user/book-appointment',
      headers: { token: secondUserToken },
      body: { docId: targetDocId, slotDate: futureDateStr, slotTime: futureSlotTime },
    });
    record('T24', 'Re-booking', 'Re-booking a previously cancelled slot succeeds with 201', r21.status === 201);

    // T25: Patient cannot cancel another user's appointment (403)
    const r22 = await request({
      method: 'POST',
      path: '/api/user/cancel-appointment',
      headers: { token: secondUserToken },
      body: { appointmentId: secondAppointmentId },
    });
    record('T25', 'Security', "Patient cannot cancel another user's appointment (403)", r22.status === 403);

    // T26: Doctor cannot touch another doctor's appointment (Doctor Data Isolation)
    const rCrossDoc = await request({
      method: 'POST',
      path: '/api/doctor/complete-appointment',
      headers: { dtoken: secondDoctorToken },
      body: { appointmentId: secondAppointmentId },
    });
    record('T26', 'Security', "Doctor cannot touch another doctor's appointment (403)", rCrossDoc.status === 403);

    // T27: Demo payment executed on valid active appointment
    const r23 = await request({
      method: 'POST',
      path: '/api/user/payment-demo',
      headers: { token: userToken },
      body: { appointmentId: secondAppointmentId },
    });
    const t27Pass = r23.status === 200 && r23.body.success && r23.body.paymentId?.startsWith('demo_pay_');
    record('T27', 'Payment', 'Demo payment executed successfully on active appointment', t27Pass);

    // T28: Demo payment blocked on cancelled appointment
    const r24 = await request({
      method: 'POST',
      path: '/api/user/payment-demo',
      headers: { token: userToken },
      body: { appointmentId: bookedAppointmentId },
    });
    record('T28', 'Payment', 'Demo payment blocked on cancelled appointment (400)', r24.status === 400);

    // T29: Duplicate payment attempt on already paid appointment
    const r25 = await request({
      method: 'POST',
      path: '/api/user/payment-demo',
      headers: { token: userToken },
      body: { appointmentId: secondAppointmentId },
    });
    record('T29', 'Payment', 'Duplicate payment attempt on paid appointment rejected (400)', r25.status === 400);

    // T30: Demo payment returns HTTP 403 when NODE_ENV=production
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const r26 = await request({
      method: 'POST',
      path: '/api/user/payment-demo',
      headers: { token: userToken },
      body: { appointmentId: secondAppointmentId },
    });
    process.env.NODE_ENV = originalEnv;
    record('T30', 'Security', 'Demo payment returns HTTP 403 when NODE_ENV=production', r26.status === 403);

    // T31: Doctor marks an appointment completed
    const r27 = await request({
      method: 'POST',
      path: '/api/doctor/complete-appointment',
      headers: { dtoken: doctorToken },
      body: { appointmentId: secondAppointmentId },
    });
    record('T31', 'Doctor Flow', 'Doctor marks assigned appointment completed', r27.status === 200 && r27.body.success);

    // T32: Doctor dashboard aggregates earnings only from paid/completed appointments
    const r28 = await request({
      method: 'GET',
      path: '/api/doctor/dashboard',
      headers: { dtoken: doctorToken },
    });
    const t32Pass = r28.status === 200 && r28.body.dashData && r28.body.dashData.earnings > 0 && r28.body.dashData.patients > 0;
    record('T32', 'Doctor Flow', 'Doctor dashboard aggregates realized earnings (from paid/completed only)', t32Pass);

  } catch (err) {
    console.error('Fatal test error:', err);
  } finally {
    if (serverInstance) {
      serverInstance.close();
    }
  }

  console.log('\n========================================================================');
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.filter((r) => !r.passed).length;
  console.log(`Summary: Total Tests: ${results.length} | PASSED: ${passedCount} | FAILED: ${failedCount}`);
  console.log('========================================================================\n');

  if (failedCount > 0 || passedCount < 30) {
    console.error('❌ Test Suite FAILED: Some tests did not pass.\n');
    process.exit(1);
  } else {
    console.log('✅ ALL TEST SCENARIOS PASSED: Full system security, concurrency, RBAC & business logic verified.\n');
    process.exit(0);
  }
}

runTestSuite();
