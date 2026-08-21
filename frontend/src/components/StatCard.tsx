import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  colorScheme?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'blue';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  colorScheme = 'indigo'
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50/70',
      iconBg: 'bg-indigo-600 text-white',
      border: 'border-indigo-100',
      accent: 'text-indigo-600',
    },
    emerald: {
      bg: 'bg-emerald-50/70',
      iconBg: 'bg-emerald-600 text-white',
      border: 'border-emerald-100',
      accent: 'text-emerald-600',
    },
    amber: {
      bg: 'bg-amber-50/70',
      iconBg: 'bg-amber-600 text-white',
      border: 'border-amber-100',
      accent: 'text-amber-600',
    },
    rose: {
      bg: 'bg-rose-50/70',
      iconBg: 'bg-rose-600 text-white',
      border: 'border-rose-100',
      accent: 'text-rose-600',
    },
    blue: {
      bg: 'bg-blue-50/70',
      iconBg: 'bg-blue-600 text-white',
      border: 'border-blue-100',
      accent: 'text-blue-600',
    }
  };

  const scheme = colorMap[colorScheme];

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm border ${scheme.border} transition-all duration-200 hover:shadow-md hover:translate-y-[-2px]`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-slate-900 font-heading tracking-tight">{value}</h3>
            {trend && (
              <span className={`text-xs font-semibold ${trend.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl shadow-sm ${scheme.iconBg}`}>
          <Icon size={22} strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
};
