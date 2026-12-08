
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#D8D4CA] bg-[#EAE7DF] p-5 shadow-[5px_5px_12px_#d8d4ca,-5px_-5px_12px_#ffffff] transition-transform duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#777368]">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#292923]">
            {value}
          </h3>
        </div>

        <div className="rounded-xl bg-[#F1E8D9] p-3">
          <Icon size={20} className="text-[#8B704B]" />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#777368]">
        {description}
      </p>
    </div>
  );
}
