/**
 * Legacy import path — accounts are segregated by role in separate collections.
 * @see AdminAccount, IssuerAccount, StudentAccount
 */
export { AdminAccount } from './AdminAccount.js';
export { IssuerAccount } from './IssuerAccount.js';
export { StudentAccount } from './StudentAccount.js';
export { ROLES, findAccountByEmail, findAccountById, emailExists, withAccountRole } from '../services/accountService.js';