
export interface CartItem {
  id: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  isAvailable: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    price: string;
    stock: number;
    status: string;
    store: string;
    image: {
      url: string;
      alt: string | null;
    } | null;
  };
  variant: {
    id: string;
    name: string;
    value: string;
    price: string | null;
    stock: number;
  } | null;
}

export interface CartData {
  items: CartItem[];
  itemCount: number;
  subtotal: string;
}

export interface CartApiResponse {
  success: boolean;
  message?: string;
  cart?: CartData;
}
