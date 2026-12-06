
export type InventoryStockStatus =
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK";

export type InventoryProductStatus =
  | "ACTIVE"
  | "ON_HOLD"
  | "ARCHIVED";

export interface InventoryImage {
  id: string;
  url: string;
  alt: string | null;
}

export interface InventoryCategory {
  id: string;
  name: string;
}

export interface InventoryVariant {
  id: string;
  name: string;
  value: string;
  stock: number;
}

export interface InventoryProduct {
  id: string;
  name: string;
  slug: string;
  stock: number;
  status: InventoryProductStatus;
  updatedAt: string;

  category: InventoryCategory;
  images: InventoryImage[];
  variants: InventoryVariant[];

  availableStock: number;
  stockStatus: InventoryStockStatus;
  hasVariants: boolean;
}

export interface InventoryStats {
  totalProducts: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
}

export interface InventoryPagination {
  currentPage: number;
  pageSize: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SellerInventoryResponse {
  success: boolean;
  inventory: InventoryProduct[];
  stats: InventoryStats;
  pagination: InventoryPagination;
  lowStockThreshold: number;
  message?: string;
}

export interface InventoryFiltersState {
  search: string;
  categoryId: string;
  stockStatus: InventoryStockStatus | "";
}

export interface UpdateProductStockInput {
  type: "PRODUCT";
  stock: number;
}

export interface UpdateVariantStockInput {
  type: "VARIANT";
  variantId: string;
  stock: number;
}

export type UpdateInventoryInput =
  | UpdateProductStockInput
  | UpdateVariantStockInput;

export interface UpdateInventoryResponse {
  success: boolean;
  message: string;
  inventory?: {
    productId: string;
    variantId?: string;
    type: "PRODUCT" | "VARIANT";
    stock: number;
  };
}
