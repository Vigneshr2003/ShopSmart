import mongoose, { Schema } from "mongoose";
import { ADDRESS_TYPES } from "../types/address.types.js";
import type { AddressDTO, AddressType } from "../types/address.types.js";

export interface IAddress {
  user: mongoose.Types.ObjectId;
  fullName: string;
  mobileNumber: string;
  pinCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  addressType: AddressType;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    mobileNumber: { type: String, required: true, trim: true },
    pinCode: { type: String, required: true, trim: true },
    houseNumber: { type: String, required: true, trim: true, maxlength: 120 },
    street: { type: String, required: true, trim: true, maxlength: 160 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    addressType: {
      type: String,
      enum: ADDRESS_TYPES,
      default: "Home",
      required: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  { timestamps: true },
);

addressSchema.index({ user: 1, isDefault: -1, updatedAt: -1 });

export function toAddressDTO(
  doc: IAddress & { _id: mongoose.Types.ObjectId },
): AddressDTO {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    mobileNumber: doc.mobileNumber,
    pinCode: doc.pinCode,
    houseNumber: doc.houseNumber,
    street: doc.street,
    city: doc.city,
    state: doc.state,
    addressType: doc.addressType,
    isDefault: doc.isDefault,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const AddressModel = mongoose.model<IAddress>("Address", addressSchema);
