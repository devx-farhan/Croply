"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import type { Expert } from "@/lib/types";
import { ChevronLeft, ChevronRight, Search, Star } from "lucide-react";

export default function ExpertsPage() {
  const [experts, setExperts] = useState<Expert[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    const params: Record<string, string> = { page: String(page), limit: "15" };
    if (search) params.search = search;

    api
      .getExperts(params)
      .then((res) => {
        setExperts(res.experts);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  function applySearch() {
    setSearch(searchInput);
    setPage(1);
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Experts</h1>
        <p className="text-sm text-gray-500 mt-1">{total} registered experts</p>
      </div>

      <div className="flex gap-3">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2.5 flex-1 max-w-72">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySearch()}
            className="text-sm outline-none flex-1 bg-transparent"
          />
        </div>
        <button
          onClick={applySearch}
          className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
        >
          Search
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-7 h-7 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <p className="text-red-600 text-sm text-center py-12">{error}</p>
        ) : experts.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-12">No experts found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {[
                    "Name",
                    "Domain",
                    "Location",
                    "Call Rate",
                    "Visit Rate",
                    "Bookings",
                    "Earnings",
                    "Rating",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left text-xs font-medium text-gray-500 px-4 py-3 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {experts.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{e.fullName}</div>
                      <div className="text-xs text-gray-400">{e.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                        {e.domain}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {e.district}, {e.state}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{formatCurrency(e.callRate)}</td>
                    <td className="px-4 py-3 text-gray-700">{formatCurrency(e.visitRate)}</td>
                    <td className="px-4 py-3 text-gray-700">{e.totalBookings}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {formatCurrency(e.totalEarnings)}
                    </td>
                    <td className="px-4 py-3">
                      {e.avgRating !== null ? (
                        <span className="flex items-center gap-1 text-gray-700">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {e.avgRating}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
