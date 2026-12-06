"use client";

"use client";

import { Ban, CheckCircle, Store } from "lucide-react";

export interface Seller {
  id: string;
  name: string | null;
  email: string;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt: string;
  store: {
    id: string;
    name: string;
    slug: string;
    status: "ACTIVE" | "SUSPENDED";
    createdAt: string;
    totalProducts: number;
    plan: "FREE" | "PRO" | null;
  } | null;
}

interface SellerRowProps {
  seller: Seller;
  onStatusChange: (seller: Seller) => void;
}

function StatusBadge({ status }: { status: "ACTIVE" | "SUSPENDED" }) {
  const active = status === "ACTIVE";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {active ? "Active" : "Suspended"}
    </span>
  );
}

export default function SellerRow({ seller, onStatusChange }: SellerRowProps) {
  const active = seller.status === "ACTIVE";

  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
      <td className="px-5 py-4">
        <div className="font-medium text-gray-900">
          {seller.name || "Unnamed Seller"}
        </div>
        <div className="mt-1 text-xs text-gray-500">{seller.email}</div>
      </td>

      <td className="px-5 py-4">
        {seller.store ? (
          <>
            <div className="flex items-center gap-2 font-medium text-gray-800">
              <Store size={15} className="text-gray-400" />
              {seller.store.name}
            </div>
            <div className="mt-1 text-xs text-gray-500">
              /{seller.store.slug}
            </div>
          </>
        ) : (
          <span className="text-sm text-gray-400">No store</span>
        )}
      </td>

      <td className="px-5 py-4">
        {seller.store ? (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              seller.store.plan === "PRO"
                ? "bg-purple-100 text-purple-700"
                : seller.store.plan === "FREE"
                  ? "bg-gray-100 text-gray-700"
                  : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {seller.store.plan ?? "No Plan"}
          </span>
        ) : (
          <span className="text-sm text-gray-400">—</span>
        )}
      </td>

      <td className="px-5 py-4 text-sm text-gray-700">
        {seller.store ? seller.store.totalProducts : "—"}
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={seller.status} />
      </td>

      <td className="px-5 py-4">
        {seller.store ? (
          <StatusBadge status={seller.store.status} />
        ) : (
          <span className="text-sm text-gray-400">—</span>
        )}
      </td>

      <td className="px-5 py-4 text-sm text-gray-500">
        {new Date(seller.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </td>

      <td className="px-5 py-4">
        <button
          type="button"
          onClick={() => onStatusChange(seller)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            active
              ? "bg-red-50 text-red-700 hover:bg-red-100"
              : "bg-green-50 text-green-700 hover:bg-green-100"
          }`}
        >
          {active ? (
            <>
              <Ban size={14} />
              Suspend
            </>
          ) : (
            <>
              <CheckCircle size={14} />
              Restore
            </>
          )}
        </button>
      </td>
    </tr>
  );
}
