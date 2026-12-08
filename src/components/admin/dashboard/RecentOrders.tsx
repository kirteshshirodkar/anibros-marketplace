
import Link from "next/link";

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
}

interface RecentOrdersProps {
  orders: RecentOrder[];
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function getStatusClasses(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    case "SHIPPED":
      return "bg-blue-100 text-blue-700";
    case "PROCESSING":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function RecentOrders({
  orders,
}: RecentOrdersProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] shadow-sm">
      <div className="flex items-center justify-between border-b border-[#D8D4CA] px-5 py-4">
        <div>
          <h2 className="font-semibold text-[#292923]">
            Recent Orders
          </h2>

          <p className="mt-1 text-xs text-[#777368]">
            Latest orders across the marketplace
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="text-sm font-semibold text-[#8B704B] transition-colors hover:text-[#634C30]"
        >
          View all
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm text-[#777368]">
            No orders found yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1E8D9] text-xs uppercase text-[#777368]">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#D8D4CA]">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-[#F1EDE4]"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-[#292923]">
                    {order.orderNumber}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-[#292923]">
                      {order.user.name || "Customer"}
                    </p>

                    <p className="text-xs text-[#777368]">
                      {order.user.email}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-[#777368]">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#292923]">
                    {formatCurrency(order.totalAmount)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                        order.status,
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
