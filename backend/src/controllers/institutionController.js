import { Institution } from '../models/Institution.js';
import { logAudit } from '../services/auditService.js';
import { ok, fail } from '../utils/apiResponse.js';

/** Public institution self-registration (pending admin approval). */
export async function publicRegisterInstitution(req, res, next) {
  try {
    const { name, contactEmail, registrationNumber, address, website } = req.body;
    if (!name || !contactEmail) {
      return fail(res, 'Institution name and contact email are required');
    }

    const institution = await Institution.create({
      name,
      contactEmail,
      registrationNumber: registrationNumber || '',
      address: address || '',
      website: website || '',
      status: 'pending',
    });

    await logAudit({
      action: 'INSTITUTION_REGISTRATION_REQUEST',
      institutionId: institution._id,
      details: { name, contactEmail },
      ipAddress: req.ip,
    });

    return ok(
      res,
      {
        message: 'Registration submitted. A platform administrator must approve your institution.',
        institutionId: institution._id,
        status: institution.status,
      },
      201
    );
  } catch (err) {
    next(err);
  }
}