
export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface AddressApiResponse {
  success: boolean;
  message?: string;
  addresses?: Address[];
  address?: Address;
}
