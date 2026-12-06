
export type OrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type SellerOrderStatus = OrderItemStatus | "MIXED";

export interface SellerOrderCustomer {
  name: string;
  email: string;
}

export interface SellerOrderItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  status: OrderItemStatus;
}

export interface SellerOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: SellerOrderCustomer;
  itemCount: number;
  sellerSubtotal: string;
  status: SellerOrderStatus;
  items: SellerOrderItem[];
}

export interface SellerOrderStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  mixedOrders: number;
}

export interface SellerOrderPagination {
  currentPage: number;
  pageSize: number;
  totalOrders: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SellerOrdersResponse {
  success: boolean;
  orders: SellerOrder[];
  stats: SellerOrderStats;
  pagination: SellerOrderPagination;
  message?: string;
}

export interface SellerOrderDetails extends SellerOrder {
  updatedAt: string;
  address: Record<string, unknown>;
}

export interface SellerOrderDetailsResponse {
  success: boolean;
  order: SellerOrderDetails;
  message?: string;
}

export interface SellerOrderFilters {
  search: string;
  status: OrderItemStatus | "";
}

export interface UpdateSellerOrderStatusInput {
  status: OrderItemStatus;
}

export interface UpdateSellerOrderStatusResponse {
  success: boolean;
  message: string;
  orderItem?: {
    id: string;
    productName?: string;
    previousStatus?: OrderItemStatus;
    status: OrderItemStatus;
  };
}
