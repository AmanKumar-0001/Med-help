import validator from 'validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import doctorModel from '../models/doctorModel.js';
import appointmentModel from '../models/appointmentModel.js';

// Helper to check if slot time is at least 1 hour from now for today's date
const isSlotAtLeastOneHourAhead = (slotDateStr, slotTimeStr) => {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todayAltStr = `${now.getDate()}_${now.getMonth() + 1}_${now.getFullYear()}`;

  // If not today, slot is valid
  if (slotDateStr !== todayStr && slotDateStr !== todayAltStr) {
    return true;
  }

  // Parse slotTime, e.g. "10:00 AM" or "02:30 PM"
  const match = slotTimeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return true;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const modifier = match[3].toUpperCase();

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  const slotDateTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0);
  const minValidTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour ahead

  return slotDateTime >= minValidTime;
};

// 1. User Registration
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await userModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const user = await newUser.save();
    const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({ success: true, token });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 2. User Login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await userModel.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.status(200).json({ success: true, token });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Get User Profile
export const getProfile = async (req, res) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId).select('-password');
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }
    return res.status(200).json({ success: true, userData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Update User Profile
export const updateProfile = async (req, res) => {
  try {
    const { userId, name, phone, address, dob, gender } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }

    let parsedAddress = address;
    if (typeof address === 'string') {
      try {
        parsedAddress = JSON.parse(address);
      } catch (e) {
        parsedAddress = { line1: address, line2: '' };
      }
    }

    const updateFields = {
      name: name.trim(),
      phone: phone || '',
      address: parsedAddress || { line1: '', line2: '' },
      dob: dob || 'Not Selected',
      gender: gender || 'Not Selected',
    };

    if (req.file) {
      updateFields.image = req.file.filename;
    }

    await userModel.findByIdAndUpdate(userId, updateFields);
    return res.status(200).json({ success: true, message: 'Profile updated successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Book Appointment (Atomic double-booking prevention)
export const bookAppointment = async (req, res) => {
  try {
    const { userId, docId, slotDate, slotTime } = req.body;

    if (!docId || !slotDate || !slotTime) {
      return res.status(400).json({ success: false, message: 'Doctor ID, slot date, and slot time are required.' });
    }

    // Temporal validation: ensure slot is >= 1 hour ahead if booking today
    if (!isSlotAtLeastOneHourAhead(slotDate, slotTime)) {
      return res.status(400).json({ success: false, message: 'Appointments for today must be scheduled at least 1 hour in advance.' });
    }

    const doctor = await doctorModel.findById(docId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    if (!doctor.available) {
      return res.status(400).json({ success: false, message: 'Doctor is currently not available for bookings.' });
    }

    const user = await userModel.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Patient account not found.' });
    }

    // Step 1: Atomic conditional update on slots_booked to prevent race conditions
    const updateQuery = {
      _id: docId,
      available: true,
      [`slots_booked.${slotDate}`]: { $ne: slotTime },
    };

    const updatedDoctor = await doctorModel.findOneAndUpdate(
      updateQuery,
      { $push: { [`slots_booked.${slotDate}`]: slotTime } },
      { new: true }
    );

    if (!updatedDoctor) {
      return res.status(409).json({ success: false, message: 'Selected slot is no longer available. Please select another time.' });
    }

    // Step 2: Create Appointment with snapshot
    try {
      const appointmentData = {
        userId,
        docId,
        slotDate,
        slotTime,
        userData: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          gender: user.gender,
          dob: user.dob,
        },
        docData: {
          name: doctor.name,
          speciality: doctor.speciality,
          degree: doctor.degree,
          fees: doctor.fees,
          image: doctor.image,
          address: doctor.address,
        },
        docAddress: doctor.address,
        amount: doctor.fees,
        date: Date.now(),
      };

      const newAppointment = new appointmentModel(appointmentData);
      await newAppointment.save();

      return res.status(201).json({ success: true, message: 'Appointment booked successfully.' });
    } catch (dbErr) {
      // Step 3: Rollback reservation if unique compound index collision occurred
      await doctorModel.findByIdAndUpdate(docId, {
        $pull: { [`slots_booked.${slotDate}`]: slotTime },
      });
      return res.status(409).json({ success: false, message: 'Slot was reserved concurrently. Please choose another slot.' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 6. List User Appointments
export const listAppointments = async (req, res) => {
  try {
    const { userId } = req.body;
    const appointments = await appointmentModel.find({ userId }).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 7. Cancel Appointment (Slot release)
export const cancelAppointment = async (req, res) => {
  try {
    const { userId, appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.userId.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized action. You do not own this appointment.' });
    }

    if (appointment.cancelled) {
      return res.status(400).json({ success: false, message: 'Appointment is already cancelled.' });
    }

    appointment.cancelled = true;
    await appointment.save();

    // Release slot from doctor's slots_booked
    await doctorModel.findByIdAndUpdate(appointment.docId, {
      $pull: { [`slots_booked.${appointment.slotDate}`]: appointment.slotTime },
    });

    return res.status(200).json({ success: true, message: 'Appointment cancelled and slot released successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 8. Demo Online Payment
export const paymentDemo = async (req, res) => {
  try {
    // Strict production guard: Demo payment endpoint blocked in production mode
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Demo payments are strictly disabled in production mode.' });
    }

    const { userId, appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.userId.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You do not own this appointment.' });
    }

    if (appointment.cancelled) {
      return res.status(400).json({ success: false, message: 'Cannot process payment for a cancelled appointment.' });
    }

    if (appointment.payment) {
      return res.status(400).json({ success: false, message: 'This appointment has already been paid.' });
    }

    // Simulated network processing delay (1.5 seconds)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    appointment.payment = true;
    appointment.paymentMethod = 'demo_online';
    appointment.paymentId = `demo_pay_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Demo payment completed successfully.',
      paymentId: appointment.paymentId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
