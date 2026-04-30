"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import { formatCurrency, formatMonthLabel } from "@/lib/utils";
import type { AnalyticsResponse } from "@/lib/types";
import {
  BookCheck,
  BookX,
  Clock,
  IndianRupee,
  Layers,
  Phone,
  Tractor,
} from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-full min-h-96">
        <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-red-600 text-sm">Failed to load analytics: {error}</div>
    );

  if (!data) return null;

  const { overview, revenueByMonth, topExperts } = data;

  const chartData = revenueByMonth.map((m) => ({
    ...m,
    month: formatMonthLabel(m.month),
  }));

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of all platform activity</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(overview.totalRevenue)}
          icon={IndianRupee}
          color="bg-green-600"
        />
        <StatCard
          label="Total Bookings"
          value={overview.totalBookings}
          icon={Layers}
          color="bg-blue-500"
        />
        <StatCard
          label="Confirmed"
          value={overview.confirmedBookings}
          icon={BookCheck}
          color="bg-emerald-500"
        />
        <StatCard
          label="Pending"
          value={overview.pendingBookings}
          icon={Clock}
          color="bg-amber-500"
        />
        <StatCard
          label="Cancelled"
          value={overview.cancelledBookings}
          icon={BookX}
          color="bg-red-500"
        />
        <StatCard
          label="Call Bookings"
          value={overview.callBookings}
          icon={Phone}
          color="bg-violet-500"
        />
        <StatCard
          label="Field Visits"
          value={overview.visitBookings}
          icon={Tractor}
          color="bg-orange-500"
        />
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-6">Revenue — Last 12 Months</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-12">No data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), "Revenue"]}
                contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb", fontSize: 12 }}
              />
              <Bar dataKey="revenue" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top experts */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Top Experts by Earnings</h2>
        {topExperts.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No data yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left font-medium text-gray-500 py-2 pr-4">#</th>
                <th className="text-left font-medium text-gray-500 py-2 pr-4">Expert</th>
                <th className="text-left font-medium text-gray-500 py-2 pr-4">Domain</th>
                <th className="text-right font-medium text-gray-500 py-2 pr-4">Bookings</th>
                <th className="text-right font-medium text-gray-500 py-2">Earnings</th>
              </tr>
            </thead>
            <tbody>
              {topExperts.map((e, i) => (
                <tr key={e.id} className="border-b border-gray-50 last:border-0">
                  <td className="py-3 pr-4 text-gray-400 font-medium">{i + 1}</td>
                  <td className="py-3 pr-4 font-medium text-gray-900">{e.fullName}</td>
                  <td className="py-3 pr-4">
                    <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                      {e.domain}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right text-gray-600">{e.totalBookings}</td>
                  <td className="py-3 text-right font-semibold text-gray-900">
                    {formatCurrency(e.totalEarnings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
