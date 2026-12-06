
"use client";

import type { Seller } from "./SellerRow";
import SellerRow from "./SellerRow";

interface SellerTableProps {
  sellers: Seller[];
  loading: boolean;
  onStatusChange: (seller: Seller) => void;
}

export default function SellerTable({
  sellers = [],
  loading,
  onStatusChange,
}: SellerTableProps) {
  const columns = [
    "Seller",
    "Store",
    "Plan",
    "Products",
    "Seller Status",
    "Store Status",
    "Joined",
    "Action",
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center text-sm text-gray-500"
                >
                  Loading sellers...
                </td>
              </tr>
            ) : sellers.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center"
                >
                  <p className="font-medium text-gray-700">
                    No sellers found
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            ) : (
              sellers.map((seller) => (
                <SellerRow
                  key={seller.id}
                  seller={seller}
                  onStatusChange={onStatusChange}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
