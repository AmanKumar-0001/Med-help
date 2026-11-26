import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    clinicName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    fullAddress: { type: String, required: true, trim: true },
    mapQuery: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    image: { type: String, required: true },
    speciality: {
      type: String,
      required: true,
      enum: [
        'General physician',
        'Gynecologist',
        'Dermatologist',
        'Pediatricians',
        'Neurologist',
        'Gastroenterologist',
      ],
    },
    degree: { type: String, required: true },
    experience: { type: String, default: 'Demo Practice' },
    about: { type: String, required: true },
    available: { type: Boolean, default: true },
    fees: { type: Number, required: true, min: 0 },
    slots_booked: { type: Map, of: [String], default: {} },
    address: {
      type: addressSchema,
      required: true,
    },
    sourceUrl: { type: String, required: true },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

doctorSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const doctorModel = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
export default doctorModel;
