export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;

  category: {
    name: string;
    slug: string;
  };

  store: {
    name: string;
    slug: string;
  };

  images: {
    url: string;
    alt: string | null;
    position: number;
  }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Pagination {
  currentPage: number;
  pageSize: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProductListResponse {
  success: boolean;
  products: Product[];
  pagination: Pagination;
  message?: string;
}

export interface ProductFiltersState {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: "newest" | "price_asc" | "price_desc";
}

export interface ProductDetailImage {
  id: string;
  url: string;
  alt: string | null;
  position: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  price: string | null;
  stock: number;
}

export interface ProductDetails {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  price: string;
  stock: number;
  category: {
    name: string;
    slug: string;
  };
  store: {
    name: string;
    slug: string;
  };
  images: ProductDetailImage[];
  variants: ProductVariant[];
}

export interface ProductDetailResponse {
  success: boolean;
  product?: ProductDetails;
  message?: string;
}
