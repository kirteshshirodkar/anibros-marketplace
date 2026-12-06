
"use client";

import {
  Archive,
  CheckCircle,
  PauseCircle,
  PlayCircle,
} from "lucide-react";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  status: "ACTIVE" | "ON_HOLD" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
  };
  store: {
    id: string;
    name: string;
    slug: string;
    status: "ACTIVE" | "SUSPENDED";
    owner: {
      id: string;
      name: string | null;
      email: string;
      status: "ACTIVE" | "SUSPENDED";
    };
  };
}

interface ProductRowProps {
  product: Product;
  onStatusChange: (product: Product) => void;
}

function ProductStatusBadge({
  status,
}: {
  status: Product["status"];
}) {
  const styles = {
    ACTIVE: "bg-green-100 text-green-700",
    ON_HOLD: "bg-amber-100 text-amber-700",
    ARCHIVED: "bg-gray-100 text-gray-600",
  };

  const labels = {
    ACTIVE: "Active",
    ON_HOLD: "On Hold",
    ARCHIVED: "Archived",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function ProductRow({
  product,
  onStatusChange,
}: ProductRowProps) {
  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
      <td className="px-5 py-4">
        <div className="max-w-[260px]">
          <p className="truncate font-medium text-gray-900">
            {product.name}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-gray-500">
            {product.description || "No description"}
          </p>
        </div>
      </td>

      <td className="px-5 py-4">
        <span className="text-sm text-gray-700">
          {product.category?.name ?? "Uncategorized"}
        </span>
      </td>

      <td className="px-5 py-4">
        <p className="font-medium text-gray-800">
          {product.store?.name ?? "Unknown Store"}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {product.store?.owner?.name ||
            product.store?.owner?.email ||
            "Unknown Seller"}
        </p>
      </td>

      <td className="px-5 py-4 text-sm font-medium text-gray-800">
        {new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 2,
        }).format(product.price)}
      </td>

      <td className="px-5 py-4">
        <span
          className={`text-sm font-medium ${
            product.stock === 0
              ? "text-red-600"
              : product.stock <= 5
                ? "text-amber-600"
                : "text-gray-700"
          }`}
        >
          {product.stock}
        </span>
      </td>

      <td className="px-5 py-4">
        <ProductStatusBadge status={product.status} />
      </td>

      <td className="px-5 py-4">
        <button
          type="button"
          disabled={product.status === "ARCHIVED"}
          onClick={() => onStatusChange(product)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
            product.status === "ACTIVE"
              ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
              : "bg-green-50 text-green-700 hover:bg-green-100"
          }`}
        >
          {product.status === "ACTIVE" ? (
            <>
              <PauseCircle size={14} />
              Place on hold
            </>
          ) : product.status === "ON_HOLD" ? (
            <>
              <PlayCircle size={14} />
              Restore
            </>
          ) : (
            <>
              <Archive size={14} />
              Archived
            </>
          )}
        </button>
      </td>
    </tr>
  );
}
