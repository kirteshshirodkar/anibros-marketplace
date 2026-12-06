import { Users, UserCheck, UserX } from "lucide-react";

interface SellerStatsProps {
  totalSellers: number;
  activeSellers: number;
  suspendedSellers: number;
}

const stats = [
  {
    key: "total",
    label: "Total Sellers",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "active",
    label: "Active Sellers",
    icon: UserCheck,
    color: "bg-green-50 text-green-600",
  },
  {
    key: "suspended",
    label: "Suspended Sellers",
    icon: UserX,
    color: "bg-red-50 text-red-600",
  },
] as const;

export default function SellerStats({
  totalSellers,
  activeSellers,
  suspendedSellers,
}: SellerStatsProps) {
  const values = {
    total: totalSellers,
    active: activeSellers,
    suspended: suspendedSellers,
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.key}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {values[stat.key]}
                </p>
              </div>

              <div className={`rounded-lg p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
