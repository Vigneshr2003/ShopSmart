export const ADDRESS_TYPES = ["Home", "Work", "Other"] as const;
export type AddressType = (typeof ADDRESS_TYPES)[number];

export interface AddressSnapshot {
  fullName: string;
  mobileNumber: string;
  pinCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  addressType: AddressType;
}

export interface AddressDTO extends AddressSnapshot {
  id: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}
