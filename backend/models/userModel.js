import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    image: { type: String, default: '' },
    phone: { type: String, default: '' },
    gender: { type: String, enum: ['Male', 'Female', 'Not Selected'], default: 'Not Selected' },
    dob: { type: String, default: 'Not Selected' },
    address: {
      line1: { type: String, default: '' },
      line2: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

const userModel = mongoose.models.User || mongoose.model('User', userSchema);
export default userModel;
