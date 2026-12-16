import mongoose from 'mongoose';

const adminAccountSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true },
    phone: { type: String, default: '' },
  },
  {
    timestamps: true,
    collection: 'admin_accounts',
  }
);

export const AdminAccount = mongoose.model('AdminAccount', adminAccountSchema);