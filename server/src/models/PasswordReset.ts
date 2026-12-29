import mongoose, { Schema } from "mongoose";

export interface IPasswordReset {
  email: string;
  otpHash: string;
  expiresAt: Date;
  resendAvailableAt: Date;
  attempts: number;
  createdAt: Date;
}

const passwordResetSchema = new Schema<IPasswordReset>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    resendAvailableAt: { type: Date, required: true },
    attempts: { type: Number, default: 0, required: true },
  },
  { timestamps: true },
);

// Automatically remove expired password reset documents.
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetModel = mongoose.model<IPasswordReset>(
  "PasswordReset",
  passwordResetSchema,
);
