import mongoose from "mongoose";
import type { Request, Response } from "express";
import { z } from "zod";
import { AddressModel, toAddressDTO } from "../models/Address.js";
import { ADDRESS_TYPES } from "../types/address.types.js";

const addressInputSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name must be at most 80 characters."),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  pinCode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian PIN code."),
  houseNumber: z
    .string()
    .trim()
    .min(1, "House / flat / building number is required.")
    .max(120),
  street: z
    .string()
    .trim()
    .min(2, "Street / area / locality is required.")
    .max(160),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  addressType: z.enum(ADDRESS_TYPES).default("Home"),
  isDefault: z.boolean().optional(),
});

/** GET /api/addresses — list all saved addresses owned by the signed-in user. */
export async function listAddresses(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const docs = await AddressModel.find({ user: req.user.id })
    .sort({ isDefault: -1, updatedAt: -1 })
    .lean();

  res.status(200).json({ addresses: docs.map(toAddressDTO) });
}

/** POST /api/addresses — create a new address; first address automatically becomes default. */
export async function createAddress(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const parsed = addressInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid address details.",
    });
    return;
  }

  const existingCount = await AddressModel.countDocuments({ user: req.user.id });
  const shouldBeDefault = existingCount === 0 || Boolean(parsed.data.isDefault);

  if (shouldBeDefault && existingCount > 0) {
    await AddressModel.updateMany(
      { user: req.user.id, isDefault: true },
      { $set: { isDefault: false } },
    );
  }

  const created = await AddressModel.create({
    user: req.user.id,
    ...parsed.data,
    isDefault: shouldBeDefault,
  });

  const allDocs = await AddressModel.find({ user: req.user.id })
    .sort({ isDefault: -1, updatedAt: -1 })
    .lean();

  res.status(201).json({
    message: "Address saved.",
    address: toAddressDTO(created),
    addresses: allDocs.map(toAddressDTO),
  });
}

/** PATCH /api/addresses/:id — update an address owned by the signed-in user. */
export async function updateAddress(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const addressId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(addressId)) {
    res.status(400).json({ message: "Invalid address ID." });
    return;
  }

  const parsed = addressInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid address details.",
    });
    return;
  }

  const existing = await AddressModel.findOne({
    _id: addressId,
    user: req.user.id,
  });

  if (!existing) {
    res.status(404).json({ message: "Address not found." });
    return;
  }

  if (parsed.data.isDefault === true) {
    await AddressModel.updateMany(
      { user: req.user.id, _id: { $ne: existing._id }, isDefault: true },
      { $set: { isDefault: false } },
    );
  }

  Object.assign(existing, parsed.data);
  await existing.save();

  const allDocs = await AddressModel.find({ user: req.user.id })
    .sort({ isDefault: -1, updatedAt: -1 })
    .lean();

  res.status(200).json({
    message: "Address updated.",
    address: toAddressDTO(existing),
    addresses: allDocs.map(toAddressDTO),
  });
}

/** PATCH /api/addresses/:id/default — mark one owned address as default. */
export async function setDefaultAddress(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const addressId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(addressId)) {
    res.status(400).json({ message: "Invalid address ID." });
    return;
  }

  const target = await AddressModel.findOne({
    _id: addressId,
    user: req.user.id,
  });
  if (!target) {
    res.status(404).json({ message: "Address not found." });
    return;
  }

  await AddressModel.updateMany(
    { user: req.user.id, _id: { $ne: target._id }, isDefault: true },
    { $set: { isDefault: false } },
  );

  target.isDefault = true;
  await target.save();

  const allDocs = await AddressModel.find({ user: req.user.id })
    .sort({ isDefault: -1, updatedAt: -1 })
    .lean();

  res.status(200).json({
    message: "Default address updated.",
    addresses: allDocs.map(toAddressDTO),
  });
}

/** DELETE /api/addresses/:id — delete an owned address and promote a fallback default if needed. */
export async function deleteAddress(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  const addressId = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!mongoose.isValidObjectId(addressId)) {
    res.status(400).json({ message: "Invalid address ID." });
    return;
  }

  const deleted = await AddressModel.findOneAndDelete({
    _id: addressId,
    user: req.user.id,
  }).lean();

  if (!deleted) {
    res.status(404).json({ message: "Address not found." });
    return;
  }

  if (deleted.isDefault) {
    const nextFallback = await AddressModel.findOne({ user: req.user.id }).sort({
      updatedAt: -1,
    });
    if (nextFallback) {
      nextFallback.isDefault = true;
      await nextFallback.save();
    }
  }

  const allDocs = await AddressModel.find({ user: req.user.id })
    .sort({ isDefault: -1, updatedAt: -1 })
    .lean();

  res.status(200).json({
    message: "Address deleted.",
    addresses: allDocs.map(toAddressDTO),
  });
}
