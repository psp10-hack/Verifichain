import { AdminAccount } from '../models/AdminAccount.js';
import { IssuerAccount } from '../models/IssuerAccount.js';
import { StudentAccount } from '../models/StudentAccount.js';

export const ROLES = ['admin', 'issuer', 'student'];

/** Attach role for JWT / req.user compatibility. */
export function withAccountRole(doc, role) {
  if (!doc) return null;
  doc.role = role;
  return doc;
}

export async function emailExists(email) {
  const e = String(email).toLowerCase().trim();
  if (await AdminAccount.exists({ email: e })) return true;
  if (await IssuerAccount.exists({ email: e })) return true;
  if (await StudentAccount.exists({ email: e })) return true;
  return false;
}

export async function findAccountByEmail(email) {
  const e = String(email).toLowerCase().trim();
  let doc = await AdminAccount.findOne({ email: e });
  if (doc) return { account: withAccountRole(doc, 'admin'), role: 'admin' };
  doc = await IssuerAccount.findOne({ email: e });
  if (doc) return { account: withAccountRole(doc, 'issuer'), role: 'issuer' };
  doc = await StudentAccount.findOne({ email: e });
  if (doc) return { account: withAccountRole(doc, 'student'), role: 'student' };
  return null;
}

export async function findAccountById(id, roleHint = null) {
  if (!id) return null;
  if (roleHint === 'admin') {
    const doc = await AdminAccount.findById(id);
    return withAccountRole(doc, 'admin');
  }
  if (roleHint === 'issuer') {
    const doc = await IssuerAccount.findById(id);
    return withAccountRole(doc, 'issuer');
  }
  if (roleHint === 'student') {
    const doc = await StudentAccount.findById(id);
    return withAccountRole(doc, 'student');
  }
  let doc = await AdminAccount.findById(id);
  if (doc) return withAccountRole(doc, 'admin');
  doc = await IssuerAccount.findById(id);
  if (doc) return withAccountRole(doc, 'issuer');
  doc = await StudentAccount.findById(id);
  if (doc) return withAccountRole(doc, 'student');
  return null;
}