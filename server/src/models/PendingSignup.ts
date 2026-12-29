import mongoose, { Schema } from "mongoose";

export interface IPendingSignup {
  email: string;
  name: string;
  passwordHash: string;
  otpHash: string;
  expiresAt: Date;
  resendAvailableAt: Date;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

const pendingSignupSchema = new Schema<IPendingSignup>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    // MongoDB TTL index automatically deletes expired OTP records.
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
    resendAvailableAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const PendingSignupModel = mongoose.model<IPendingSignup>(
  "PendingSignup",
  pendingSignupSchema,
);
