import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, default: null },
    /** admin | issuer | student — for segregated account collections */
    accountType: { type: String, enum: ['admin', 'issuer', 'student', ''], default: '' },
    action: { type: String, required: true },
    certificateId: { type: String, default: null },
    institutionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Institution', default: null },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);