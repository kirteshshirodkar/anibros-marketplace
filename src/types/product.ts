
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
