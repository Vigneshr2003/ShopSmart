import mongoose from "mongoose";
import { PendingSignupModel } from "../../models/PendingSignup.js";
import type { IPendingSignup } from "../../models/PendingSignup.js";
import { UserModel } from "../../models/User.js";
import type { IUser } from "../../models/User.js";
import type {
  PendingSignupRecord,
  UserRecord,
} from "../../types/auth.types.js";

function mapUserDoc(doc: IUser & { _id: mongoose.Types.ObjectId }): UserRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    isVerified: doc.isVerified,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapPendingDoc(doc: IPendingSignup): PendingSignupRecord {
  return {
    email: doc.email,
    name: doc.name,
    passwordHash: doc.passwordHash,
    otpHash: doc.otpHash,
    expiresAt: doc.expiresAt.toISOString(),
    resendAvailableAt: doc.resendAvailableAt.toISOString(),
    attempts: doc.attempts,
    createdAt: doc.createdAt.toISOString(),
  };
}

/**
 * MongoDB-backed repository for users and pending OTP signups.
 * Keeps the same async interface so controllers and RBAC middleware stay unchanged.
 */
export async function findUserByEmail(
  email: string,
): Promise<UserRecord | undefined> {
  const doc = await UserModel.findOne({
    email: email.trim().toLowerCase(),
  }).lean();
  return doc ? mapUserDoc(doc) : undefined;
}

export async function findUserById(id: string): Promise<UserRecord | undefined> {
  if (!mongoose.isValidObjectId(id)) {
    return undefined;
  }
  const doc = await UserModel.findById(id).lean();
  return doc ? mapUserDoc(doc) : undefined;
}

export async function listUsers(): Promise<UserRecord[]> {
  const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
  return docs.map(mapUserDoc);
}

export async function createUser(user: UserRecord): Promise<UserRecord> {
  const created = await UserModel.create({
    name: user.name,
    email: user.email.trim().toLowerCase(),
    passwordHash: user.passwordHash,
    role: user.role,
    isVerified: user.isVerified,
  });
  return mapUserDoc(created.toObject());
}

export async function getPendingSignup(
  email: string,
): Promise<PendingSignupRecord | undefined> {
  const doc = await PendingSignupModel.findOne({
    email: email.trim().toLowerCase(),
  }).lean();
  return doc ? mapPendingDoc(doc) : undefined;
}

export async function savePendingSignup(
  record: PendingSignupRecord,
): Promise<PendingSignupRecord> {
  const normalized = record.email.trim().toLowerCase();
  const updated = await PendingSignupModel.findOneAndUpdate(
    { email: normalized },
    {
      email: normalized,
      name: record.name,
      passwordHash: record.passwordHash,
      otpHash: record.otpHash,
      expiresAt: new Date(record.expiresAt),
      resendAvailableAt: new Date(record.resendAvailableAt),
      attempts: record.attempts,
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  ).lean();

  return mapPendingDoc(updated);
}

export async function deletePendingSignup(email: string): Promise<void> {
  await PendingSignupModel.deleteOne({
    email: email.trim().toLowerCase(),
  });
}
