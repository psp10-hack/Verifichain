import mongoose from 'mongoose';

const issuerAccountSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution',
      default: null,
    },
    isActive: { type: Boolean, default: true },
    issuerApprovalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    phone: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
  },
  {
    timestamps: true,
    collection: 'issuer_accounts',
  }
);

issuerAccountSchema.index({ institutionId: 1 });
issuerAccountSchema.index({ issuerApprovalStatus: 1 });

export const IssuerAccount = mongoose.model('IssuerAccount', issuerAccountSchema);