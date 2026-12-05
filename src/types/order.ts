export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  address: {
    city: string;
    state: string;
  };
  itemCount: number;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: string;
    status: string;
  }[];
}

export interface CustomerOrdersApiResponse {
  success: boolean;
  message?: string;
  orders?: CustomerOrder[];
}