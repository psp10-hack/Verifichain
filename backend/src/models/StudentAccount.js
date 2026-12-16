import mongoose from 'mongoose';

const studentAccountSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
    phone: { type: String, default: '' },
  },
  {
    timestamps: true,
    collection: 'student_accounts',
  }
);

studentAccountSchema.index({ email: 1 });

export const StudentAccount = mongoose.model('StudentAccount', studentAccountSchema);