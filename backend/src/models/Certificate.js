import mongoose from 'mongoose';

const STATUSES = ['active', 'revoked', 'expired'];

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true },
    recipientName: { type: String, required: true, trim: true },
    recipientEmail: { type: String, required: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    courseInfo: { type: String, default: '' },
    eventCourse: { type: String, default: '' },
    mobile: { type: String, default: '' },
    fontStyle: { type: String, default: '' },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Institution',
      required: true,
    },
    issuedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'IssuerAccount', required: true },
    issueDate: { type: Date, required: true },
    expiryDate: { type: Date, default: null },
    integrityHash: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: 'active' },
    revokedAt: { type: Date, default: null },
    revocationReason: { type: String, default: '' },
    revokedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'IssuerAccount', default: null },
  },
  { timestamps: true }
);

certificateSchema.index({ recipientEmail: 1 });
certificateSchema.index({ institutionId: 1 });
certificateSchema.index({ status: 1 });

export const Certificate = mongoose.model('Certificate', certificateSchema);
export { STATUSES };