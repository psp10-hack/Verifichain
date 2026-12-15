import mongoose from 'mongoose';

const ROLES = ['admin', 'issuer', 'student'];

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, required: true },
    fullName: { type: String, required: true, trim: true },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution',
      default: null,
    },
    isActive: { type: Boolean, default: true },
    /** For issuer role: admin must approve before login (except seeded demo users). */
    issuerApprovalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    phone: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ institutionId: 1 });

export const User = mongoose.model('User', userSchema);
export { ROLES };