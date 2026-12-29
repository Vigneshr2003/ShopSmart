import { useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  Check,
  Home,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { MOTION_EASE } from "../../config/motion";
import { api, extractApiError } from "../../lib/api";
import type {
  Address,
  AddressFormPayload,
  AddressType,
} from "../../types/address.types";
import { Button } from "../common/Button";

interface AddressManagerProps {
  readonly addresses: readonly Address[];
  readonly selectedAddressId?: string | null;
  readonly onSelectAddress?: (addressId: string) => void;
  readonly onAddressesChange: (nextAddresses: Address[]) => void;
  readonly selectable?: boolean;
}

const EMPTY_FORM: AddressFormPayload = {
  fullName: "",
  mobileNumber: "",
  pinCode: "",
  houseNumber: "",
  street: "",
  city: "",
  state: "",
  addressType: "Home",
  isDefault: false,
};

const ADDRESS_TYPE_OPTIONS: readonly AddressType[] = ["Home", "Work", "Other"];

function getTypeIcon(type: AddressType) {
  if (type === "Work") return Briefcase;
  if (type === "Other") return MapPin;
  return Home;
}

/**
 * Reusable MongoDB-backed delivery address manager.
 * Supports add, edit, delete, set default, and radio selection on checkout.
 */
export function AddressManager({
  addresses,
  selectedAddressId = null,
  onSelectAddress,
  onAddressesChange,
  selectable = false,
}: AddressManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressFormPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const openNewForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (address: Address) => {
    setEditingId(address.id);
    setForm({
      fullName: address.fullName,
      mobileNumber: address.mobileNumber,
      pinCode: address.pinCode,
      houseNumber: address.houseNumber,
      street: address.street,
      city: address.city,
      state: address.state,
      addressType: address.addressType,
      isDefault: address.isDefault,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;
    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (form.fullName.trim().length < 2) {
      setFormError("Please enter full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) {
      setFormError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!/^[1-9]\d{5}$/.test(form.pinCode.trim())) {
      setFormError("Enter a valid 6-digit Indian PIN code.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...form,
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        pinCode: form.pinCode.trim(),
        houseNumber: form.houseNumber.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
      };

      const { data } = editingId
        ? await api.patch<{ address: Address; addresses: Address[] }>(
            `/addresses/${editingId}`,
            payload,
          )
        : await api.post<{ address: Address; addresses: Address[] }>(
            "/addresses",
            payload,
          );

      onAddressesChange(data.addresses);
      if (selectable && onSelectAddress) {
        onSelectAddress(data.address.id);
      }
      setFormOpen(false);
      setEditingId(null);
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (addressId: string) => {
    if (pendingId) return;
    setPendingId(addressId);
    setListError(null);
    try {
      const { data } = await api.patch<{ addresses: Address[] }>(
        `/addresses/${addressId}/default`,
      );
      onAddressesChange(data.addresses);
    } catch (err) {
      setListError(extractApiError(err));
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (addressId: string) => {
    if (pendingId) return;
    setPendingId(addressId);
    setListError(null);
    try {
      const { data } = await api.delete<{ addresses: Address[] }>(
        `/addresses/${addressId}`,
      );
      onAddressesChange(data.addresses);
      if (selectable && onSelectAddress && selectedAddressId === addressId) {
        const nextDefault =
          data.addresses.find((a) => a.isDefault) ?? data.addresses[0];
        if (nextDefault) {
          onSelectAddress(nextDefault.id);
        }
      }
    } catch (err) {
      setListError(extractApiError(err));
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[1.2rem] font-semibold text-charcoal">
          {selectable ? "Delivery Address" : "Saved Addresses"}
        </h2>
        {!formOpen && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-charcoal bg-surface px-3.5 text-[0.72rem] font-medium uppercase tracking-[0.1em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
          >
            <Plus size={13} strokeWidth={1.8} aria-hidden="true" />
            Add Address
          </button>
        )}
      </div>

      {listError && (
        <p
          role="alert"
          className="border-l-2 border-error bg-error/8 px-3.5 py-2.5 text-[0.82rem] text-error"
        >
          {listError}
        </p>
      )}

      {/* Add / Edit Form */}
      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.editorial }}
            onSubmit={(event) => void handleSubmit(event)}
            className="space-y-4 border border-charcoal/25 bg-ivory/45 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <p className="editorial-label text-[0.62rem] text-olive">
                {editingId ? "Edit Address" : "New Delivery Address"}
              </p>
              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                aria-label="Close address form"
                className="cursor-pointer p-1 text-muted hover:text-charcoal disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Priya Sharma"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  inputMode="numeric"
                  value={form.mobileNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mobileNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  placeholder="9876543210"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  PIN Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  value={form.pinCode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pinCode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  placeholder="600001"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  House / Flat No.
                </label>
                <input
                  type="text"
                  required
                  value={form.houseNumber}
                  onChange={(e) =>
                    setForm({ ...form, houseNumber: e.target.value })
                  }
                  placeholder="12B, Horizon Residency"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  Street / Area / Locality
                </label>
                <input
                  type="text"
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="MG Road, Near Central Park"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Chennai"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>

              <div>
                <label className="editorial-label mb-1 block text-[0.6rem] text-muted">
                  State
                </label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Tamil Nadu"
                  className="w-full border border-border bg-surface px-3 py-2 text-[0.88rem] text-charcoal focus:border-olive focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="editorial-label mr-1 text-[0.6rem] text-muted">
                  Type:
                </span>
                {ADDRESS_TYPE_OPTIONS.map((type) => {
                  const active = form.addressType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, addressType: type })}
                      className={`min-h-[32px] cursor-pointer border px-3 text-[0.74rem] font-medium transition-colors ${
                        active
                          ? "border-charcoal bg-charcoal text-ivory"
                          : "border-border bg-surface text-charcoal hover:border-olive"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[0.8rem] text-charcoal">
                <input
                  type="checkbox"
                  checked={Boolean(form.isDefault)}
                  onChange={(e) =>
                    setForm({ ...form, isDefault: e.target.checked })
                  }
                  className="accent-olive"
                />
                Set as default
              </label>
            </div>

            {formError && (
              <p
                role="alert"
                className="border-l-2 border-error bg-error/8 px-3 py-2 text-[0.8rem] text-error"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={closeForm}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={isSaving}>
                {isSaving
                  ? "Saving..."
                  : editingId
                    ? "Update Address"
                    : "Save Address"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Saved Addresses List */}
      {addresses.length === 0 ? (
        <div className="border border-dashed border-border bg-surface px-5 py-8 text-center">
          <MapPin
            size={22}
            strokeWidth={1.4}
            aria-hidden="true"
            className="mx-auto text-olive"
          />
          <p className="mt-2 text-[0.9rem] font-medium text-charcoal">
            No saved addresses yet
          </p>
          <p className="mt-1 text-[0.8rem] text-muted">
            Add a delivery address to speed up checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => {
            const Icon = getTypeIcon(address.addressType);
            const isSelected = selectable && selectedAddressId === address.id;
            const busy = pendingId === address.id;

            return (
              <div
                key={address.id}
                onClick={
                  selectable && onSelectAddress
                    ? () => onSelectAddress(address.id)
                    : undefined
                }
                role={selectable ? "radio" : undefined}
                aria-checked={selectable ? isSelected : undefined}
                tabIndex={selectable ? 0 : undefined}
                onKeyDown={
                  selectable && onSelectAddress
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectAddress(address.id);
                        }
                      }
                    : undefined
                }
                className={`border bg-surface p-4 transition-colors ${
                  selectable ? "cursor-pointer" : ""
                } ${
                  isSelected
                    ? "border-charcoal ring-1 ring-charcoal"
                    : "border-border hover:border-charcoal/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {selectable && (
                      <span
                        aria-hidden="true"
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-charcoal bg-charcoal text-ivory"
                            : "border-charcoal/40"
                        }`}
                      >
                        {isSelected && <Check size={10} strokeWidth={2.5} />}
                      </span>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-charcoal">
                          {address.fullName}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-ivory px-2 py-0.5 text-[0.62rem] font-medium uppercase tracking-[0.08em] text-charcoal">
                          <Icon size={10} strokeWidth={1.7} aria-hidden="true" />
                          {address.addressType}
                        </span>
                        {address.isDefault && (
                          <span className="bg-olive px-2 py-0.5 text-[0.62rem] font-medium uppercase tracking-[0.08em] text-ivory">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[0.84rem] leading-[1.55] text-muted">
                        {address.houseNumber}, {address.street}
                        <br />
                        {address.city}, {address.state} — {address.pinCode}
                      </p>
                      <p className="mt-1 text-[0.8rem] text-charcoal">
                        Mobile: {address.mobileNumber}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="mt-3 flex flex-wrap items-center gap-3 border-t border-border/70 pt-2.5 text-[0.72rem]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEditForm(address)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium uppercase tracking-[0.08em] text-charcoal hover:text-olive disabled:opacity-50"
                  >
                    <Pencil size={11} aria-hidden="true" />
                    Edit
                  </button>

                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSetDefault(address.id)}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium uppercase tracking-[0.08em] text-olive hover:text-charcoal disabled:opacity-50"
                    >
                      {busy && <Loader2 size={11} className="animate-spin" />}
                      Set Default
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete(address.id)}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium uppercase tracking-[0.08em] text-muted hover:text-error disabled:opacity-50"
                  >
                    <Trash2 size={11} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
