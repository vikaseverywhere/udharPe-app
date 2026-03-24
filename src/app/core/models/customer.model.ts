export interface Customer {
  id: string;
  name: string;
  mobile?: string;
  photoDataUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerWithBalance extends Customer {
  balance: number;
}
