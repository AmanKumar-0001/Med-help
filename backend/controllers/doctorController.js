import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import doctorModel from '../models/doctorModel.js';
import appointmentModel from '../models/appointmentModel.js';

// 1. Doctor Login
export const loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const doctor = await doctorModel.findOne({ email: normalizedEmail }).select('+password');
    if (!doctor) {
      return res.status(401).json({ success: false, message: 'Invalid doctor credentials.' });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid doctor credentials.' });
    }

    const dtoken = jwt.sign({ id: doctor._id, role: 'doctor' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.status(200).json({ success: true, token: dtoken, dtoken });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Doctor Appointments List
export const appointmentsDoctor = async (req, res) => {
  try {
    const { docId } = req.body;
    const appointments = await appointmentModel.find({ docId }).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Mark Appointment Completed
export const appointmentComplete = async (req, res) => {
  try {
    const { docId, appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.docId.toString() !== docId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You are not assigned to this appointment.' });
    }

    appointment.isCompleted = true;
    await appointment.save();

    return res.status(200).json({ success: true, message: 'Appointment marked as completed.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Cancel Appointment by Doctor
export const appointmentCancel = async (req, res) => {
  try {
    const { docId, appointmentId } = req.body;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.docId.toString() !== docId.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You are not assigned to this appointment.' });
    }

    appointment.cancelled = true;
    await appointment.save();

    // Release booked slot
    await doctorModel.findByIdAndUpdate(docId, {
      $pull: { [`slots_booked.${appointment.slotDate}`]: appointment.slotTime },
    });

    return res.status(200).json({ success: true, message: 'Appointment cancelled and slot released.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Doctor Dashboard Metrics
export const doctorDashboard = async (req, res) => {
  try {
    const { docId } = req.body;

    const appointments = await appointmentModel.find({ docId });

    let earnings = 0;
    const patientSet = new Set();

    appointments.forEach((item) => {
      if (item.isCompleted || item.payment) {
        earnings += item.amount;
      }
      if (item.userId) {
        patientSet.add(item.userId.toString());
      }
    });

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patientSet.size,
      latestAppointments: appointments.reverse().slice(0, 5),
    };

    return res.status(200).json({ success: true, dashData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 6. Get Doctor Profile
export const doctorProfile = async (req, res) => {
  try {
    const { docId } = req.body;
    const profileData = await doctorModel.findById(docId).select('-password');
    if (!profileData) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }
    return res.status(200).json({ success: true, profileData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 7. Update Doctor Profile
export const updateDoctorProfile = async (req, res) => {
  try {
    const { docId, fees, address, available, clinicName, line1, area, city, state, pincode } = req.body;

    const updateFields = {};
    if (fees !== undefined) updateFields.fees = Number(fees);
    if (available !== undefined) updateFields.available = Boolean(available);

    if (address !== undefined || clinicName !== undefined || line1 !== undefined) {
      let parsed = {};
      if (typeof address === 'string') {
        try {
          parsed = JSON.parse(address);
        } catch (e) {
          parsed = {};
        }
      } else if (typeof address === 'object' && address !== null) {
        parsed = address;
      }

      const finalClinic = (clinicName || parsed.clinicName || '').trim();
      const finalLine1 = (line1 || parsed.line1 || '').trim();
      const finalArea = (area || parsed.area || '').trim();
      const finalCity = (city || parsed.city || '').trim();
      const finalState = (state || parsed.state || '').trim();
      const finalPincode = (pincode || parsed.pincode || '').trim();

      if (!finalClinic || !finalLine1 || !finalArea || !finalCity || !finalState || !finalPincode) {
        return res.status(400).json({
          success: false,
          message: 'All address fields (clinicName, line1, area, city, state, pincode) are required.',
        });
      }

      updateFields.address = {
        clinicName: finalClinic,
        line1: finalLine1,
        area: finalArea,
        city: finalCity,
        state: finalState,
        pincode: finalPincode,
        fullAddress: `${finalClinic}, ${finalLine1}, ${finalArea}, ${finalCity}, ${finalState} - ${finalPincode}`,
        mapQuery: `${finalClinic} ${finalArea} ${finalCity} ${finalPincode}`.trim(),
      };
    }

    const updatedDoc = await doctorModel.findByIdAndUpdate(docId, updateFields, { new: true });
    return res.status(200).json({ success: true, message: 'Doctor profile updated successfully.', doctor: updatedDoc });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// 8. Public Doctor List
export const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select('-password -email');
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
