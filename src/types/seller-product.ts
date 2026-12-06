
export type SellerProductStatus = "ACTIVE" | "ON_HOLD" | "ARCHIVED";

export interface SellerCategory {
  id: string;
  name: string;
  slug: string;
}

export interface SellerProductImage {
  id: string;
  url: string;
  publicId: string | null;
  alt: string | null;
  position: number;
}

export interface SellerProductVariant {
  id: string;
  name: string;
  value: string;
  price: string | null;
  stock: number;
}

export interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  status: SellerProductStatus;
  createdAt: string;
  updatedAt: string;
  category: SellerCategory;
  images: SellerProductImage[];
  variants: SellerProductVariant[];
}

export interface SellerProductPagination {
  currentPage: number;
  pageSize: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SellerProductStats {
  total: number;
  active: number;
  onHold: number;
  archived: number;
}

export interface SellerProductsResponse {
  success: boolean;
  products: SellerProduct[];
  pagination: SellerProductPagination;
  stats: SellerProductStats;
  message?: string;
}

export interface SellerCategoriesResponse {
  success: boolean;
  categories: SellerCategory[];
  message?: string;
}
