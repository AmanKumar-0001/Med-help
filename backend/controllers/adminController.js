import validator from 'validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import doctorModel from '../models/doctorModel.js';
import userModel from '../models/userModel.js';
import appointmentModel from '../models/appointmentModel.js';

// 1. Admin Login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const atoken = jwt.sign({ email, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
      return res.status(200).json({ success: true, token: atoken, atoken });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid administrative credentials.' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Add New Doctor (Admin with image upload)
export const addDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, about, fees, address, clinicName, line1, area, city, state, pincode } = req.body;
    const imageFile = req.file;

    if (!name || !email || !password || !speciality || !degree || !about || !fees) {
      return res.status(400).json({ success: false, message: 'Missing required doctor fields.' });
    }

    if (!imageFile) {
      return res.status(400).json({ success: false, message: 'Doctor profile photo upload is required.' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }

    // Address Parsing & Validation
    let parsedAddress = {};
    if (typeof address === 'string') {
      try {
        parsedAddress = JSON.parse(address);
      } catch (e) {
        parsedAddress = {};
      }
    } else if (typeof address === 'object' && address !== null) {
      parsedAddress = address;
    }

    const finalClinicName = (clinicName || parsedAddress.clinicName || '').trim();
    const finalLine1 = (line1 || parsedAddress.line1 || '').trim();
    const finalArea = (area || parsedAddress.area || '').trim();
    const finalCity = (city || parsedAddress.city || '').trim();
    const finalState = (state || parsedAddress.state || '').trim();
    const finalPincode = (pincode || parsedAddress.pincode || '').trim();

    if (!finalClinicName || !finalLine1 || !finalArea || !finalCity || !finalState || !finalPincode) {
      return res.status(400).json({
        success: false,
        message: 'All address fields (clinicName, line1, area, city, state, pincode) are required.',
      });
    }

    const fullAddress = `${finalClinicName}, ${finalLine1}, ${finalArea}, ${finalCity}, ${finalState} - ${finalPincode}`;
    const mapQuery = `${finalClinicName} ${finalArea} ${finalCity} ${finalPincode}`.trim();

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await doctorModel.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Doctor already registered with this email.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const doctorData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      speciality,
      degree,
      experience: experience || 'Demo Practice',
      about,
      fees: Number(fees),
      image: imageFile.filename,
      sourceUrl: req.body.sourceUrl || 'https://www.google.com/maps',
      available: true,
      slots_booked: {},
      address: {
        clinicName: finalClinicName,
        line1: finalLine1,
        area: finalArea,
        city: finalCity,
        state: finalState,
        pincode: finalPincode,
        fullAddress,
        mapQuery,
      },
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    return res.status(201).json({ success: true, message: 'Doctor added successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Get All Doctors (Admin view)
export const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select('-password');
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Change Doctor Availability
export const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;

    const doctor = await doctorModel.findById(docId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    await doctorModel.findByIdAndUpdate(docId, { available: !doctor.available });
    return res.status(200).json({ success: true, message: 'Doctor availability updated.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Get All Appointments (Admin view)
export const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({}).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 6. Cancel Appointment by Admin
export const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    appointment.cancelled = true;
    await appointment.save();

    // Release slot from doctor slots_booked
    await doctorModel.findByIdAndUpdate(appointment.docId, {
      $pull: { [`slots_booked.${appointment.slotDate}`]: appointment.slotTime },
    });

    return res.status(200).json({ success: true, message: 'Appointment cancelled and slot released by Admin.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 7. Admin Dashboard Stats
export const adminDashboard = async (req, res) => {
  try {
    const doctors = await doctorModel.find({});
    const users = await userModel.find({});
    const appointments = await appointmentModel.find({});

    const dashData = {
      doctors: doctors.length,
      appointments: appointments.length,
      patients: users.length,
      latestAppointments: appointments.reverse().slice(0, 5),
    };

    return res.status(200).json({ success: true, dashData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
