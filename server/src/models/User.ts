import mongoose, { Schema } from "mongoose";
import type { UserRole } from "../types/auth.types.js";

export interface ICartItem {
  product: mongoose.Types.ObjectId;
  variantId: string;
  quantity: number;
  addedAt: Date;
}

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isVerified: boolean;
  wishlist: mongoose.Types.ObjectId[];
  cart: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variantId: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Cart quantity must be a positive integer.",
      },
    },
    addedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["client", "admin"],
      default: "client",
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      required: true,
    },
    wishlist: {
      type: [{ type: Schema.Types.ObjectId, ref: "Product" }],
      default: [],
    },
    cart: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const UserModel = mongoose.model<IUser>("User", userSchema);
