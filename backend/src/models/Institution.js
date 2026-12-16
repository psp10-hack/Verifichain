import mongoose from 'mongoose';

const STATUSES = ['pending', 'approved', 'rejected', 'suspended'];

const institutionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    registrationNumber: { type: String, default: '', trim: true },
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, default: '' },
    website: { type: String, default: '' },
    status: { type: String, enum: STATUSES, default: 'pending' },
    statusReason: { type: String, default: '' },
    registeredByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'IssuerAccount' },
    logoContentType: { type: String, default: '' },
    logoData: { type: Buffer, default: null, select: false },
  },
  { timestamps: true }
);

institutionSchema.index({ status: 1 });
institutionSchema.index({ name: 1 });

export const Institution = mongoose.model('Institution', institutionSchema);
export { STATUSES };