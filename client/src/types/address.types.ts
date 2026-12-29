export type AddressType = "Home" | "Work" | "Other";

export interface AddressSnapshot {
  readonly fullName: string;
  readonly mobileNumber: string;
  readonly pinCode: string;
  readonly houseNumber: string;
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly addressType: AddressType;
}

export interface Address extends AddressSnapshot {
  readonly id: string;
  readonly isDefault: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AddressFormPayload extends AddressSnapshot {
  readonly isDefault?: boolean;
}
