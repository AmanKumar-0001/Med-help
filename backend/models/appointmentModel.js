import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    docId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    slotDate: { type: String, required: true },
    slotTime: { type: String, required: true },
    userData: {
      type: Object,
      required: true,
    },
    docData: {
      type: Object,
      required: true,
    },
    docAddress: {
      type: Object,
      required: true,
    },
    amount: { type: Number, required: true },
    date: { type: Number, required: true, index: true },
    cancelled: { type: Boolean, default: false, index: true },
    payment: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    paymentId: { type: String, default: '' },
    paymentMethod: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

// Compound partial unique index to guarantee atomic double-booking prevention at storage engine level
appointmentSchema.index(
  { docId: 1, slotDate: 1, slotTime: 1 },
  { unique: true, partialFilterExpression: { cancelled: false } }
);

const appointmentModel =
  mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
export default appointmentModel;
