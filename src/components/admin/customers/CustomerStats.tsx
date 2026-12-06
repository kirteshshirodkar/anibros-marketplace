
import { Users, UserCheck, UserX } from "lucide-react";

interface CustomerStatsProps {
  totalCustomers: number;
  activeCustomers: number;
  suspendedCustomers: number;
}

export default function CustomerStats({
  totalCustomers,
  activeCustomers,
  suspendedCustomers,
}: CustomerStatsProps) {
  const stats = [
    {
      title: "Total Customers",
      value: totalCustomers,
      description: "Registered customers",
      icon: Users,
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      description: "Customers with active accounts",
      icon: UserCheck,
    },
    {
      title: "Suspended Customers",
      value: suspendedCustomers,
      description: "Customers with restricted accounts",
      icon: UserX,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  {stat.value.toLocaleString("en-IN")}
                </h3>
              </div>

              <div className="rounded-lg bg-gray-100 p-3">
                <Icon size={20} className="text-gray-700" />
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
