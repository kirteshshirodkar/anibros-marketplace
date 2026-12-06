
import { Ban, CheckCircle } from "lucide-react";

export interface Customer {
  id: string;
  name: string | null;
  email: string;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt: string;
  totalOrders: number;
}

interface CustomerRowProps {
  customer: Customer;
  onStatusChange: (customer: Customer) => void;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function CustomerRow({
  customer,
  onStatusChange,
}: CustomerRowProps) {
  const isActive = customer.status === "ACTIVE";

  return (
    <tr className="transition hover:bg-gray-50">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700">
            {(customer.name || customer.email)
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">
              {customer.name || "Unnamed Customer"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {customer.email}
            </p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
        {customer.totalOrders}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
        {formatDate(customer.createdAt)}
      </td>

      <td className="whitespace-nowrap px-5 py-4">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            isActive
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {customer.status}
        </span>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-right">
        <button
          type="button"
          onClick={() => onStatusChange(customer)}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
            isActive
              ? "border-red-200 text-red-600 hover:bg-red-50"
              : "border-green-200 text-green-700 hover:bg-green-50"
          }`}
        >
          {isActive ? (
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
