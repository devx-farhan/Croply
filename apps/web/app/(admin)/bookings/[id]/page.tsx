"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { BookingDetail, BookingStatus } from "@/lib/types";
import { ArrowLeft, Loader2, MapPin, Phone, Mail, Star, Calendar } from "lucide-react";

const STATUS_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  CONFIRMED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500 shrink-0">{label}</span>
      <span className="text-sm text-gray-900 font-medium text-right">{value}</span>
    </div>
  );
}

function PersonCard({
  title,
  name,
  email,
  phone,
  location,
  extra,
}: {
  title: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">{title}</p>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
          <span className="text-green-700 font-semibold text-sm">{name.charAt(0)}</span>
        </div>
        <div>
          <p className="font-semibold text-gray-900">{name}</p>
        </div>
      </div>
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <Mail className="w-3.5 h-3.5 text-gray-400" />
          {email}
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Phone className="w-3.5 h-3.5 text-gray-400" />
          {phone}
        </div>
        <div className="flex items-start gap-2 text-gray-600">
          <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
          {location}
        </div>
        {extra}
      </div>
    </div>
  );
}

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newStatus, setNewStatus] = useState<BookingStatus>("PENDING");
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState("");

  useEffect(() => {
    api
      .getBookingDetail(id)
      .then(({ booking: b }) => {
        setBooking(b);
        setNewStatus(b.status);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusUpdate() {
    if (!booking || newStatus === booking.status) return;
    setUpdating(true);
    setUpdateMsg("");
    try {
      const { booking: updated } = await api.updateBookingStatus(id, newStatus);
      setBooking(updated);
      setUpdateMsg("Status updated successfully");
    } catch (e) {
      setUpdateMsg(e instanceof Error ? e.message : "Update failed");
    } finally {
      setUpdating(false);
    }
  }

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (error)
    return <div className="p-8 text-red-600 text-sm">Error: {error}</div>;

  if (!booking) return null;

  const { farmer, expert } = booking;

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="w-px h-4 bg-gray-200" />
        <Link href="/bookings" className="text-sm text-gray-500 hover:text-gray-900">
          Bookings
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-700 font-medium">{booking.id.slice(0, 8)}…</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Detail</h1>
          <p className="text-sm text-gray-500 mt-1">ID: {booking.id}</p>
        </div>
        <span
          className={`text-sm font-semibold px-4 py-1.5 rounded-full border ${STATUS_COLORS[booking.status]}`}
        >
          {booking.status}
        </span>
      </div>

      {/* People cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <PersonCard
          title="Farmer"
          name={farmer.fullName}
          email={farmer.email}
          phone={farmer.phone}
          location={`${farmer.locality}, ${farmer.district}, ${farmer.state} – ${farmer.pincode}`}
        />
        <PersonCard
          title="Expert"
          name={expert.fullName}
          email={expert.email}
          phone={expert.phone}
          location={`${expert.locality}, ${expert.district}, ${expert.state} – ${expert.pincode}`}
          extra={
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                {expert.domain}
              </span>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {expert.qualification}
              </span>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {expert.yearsOfExp}y exp
              </span>
            </div>
          }
        />
      </div>

      {/* Booking details */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Booking Info
          </p>
          <InfoRow
            label="Type"
            value={
              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                {booking.bookingType === "CALL" ? "Call" : "Field Visit"}
              </span>
            }
          />
          <InfoRow
            label="Date"
            value={
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                {formatDate(booking.visitDate)}
              </span>
            }
          />
          <InfoRow label="Amount" value={formatCurrency(booking.amount)} />
          <InfoRow
            label="Payment"
            value={
              <span
                className={
                  booking.paymentStatus === "PAID"
                    ? "text-blue-600"
                    : booking.paymentStatus === "REFUNDED"
                      ? "text-purple-600"
                      : "text-gray-500"
                }
              >
                {booking.paymentStatus}
              </span>
            }
          />
          <InfoRow label="Created" value={formatDate(booking.createdAt)} />
          <InfoRow label="Updated" value={formatDate(booking.updatedAt)} />
          {booking.razorpayOrderId && (
            <InfoRow
              label="Order ID"
              value={<span className="font-mono text-xs">{booking.razorpayOrderId}</span>}
            />
          )}
          {booking.razorpayPaymentId && (
            <InfoRow
              label="Payment ID"
              value={<span className="font-mono text-xs">{booking.razorpayPaymentId}</span>}
            />
          )}
        </div>

        {/* Rates card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Expert Rates
          </p>
          <InfoRow label="Call Rate" value={formatCurrency(expert.callRate)} />
          <InfoRow label="Visit Rate" value={formatCurrency(expert.visitRate)} />
          <InfoRow
            label="Avg Rating"
            value={
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                N/A
              </span>
            }
          />
        </div>
      </div>

      {/* Status update */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
          Update Status
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as BookingStatus)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none bg-gray-50"
          >
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <button
            onClick={handleStatusUpdate}
            disabled={updating || newStatus === booking.status}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
          >
            {updating && <Loader2 className="w-4 h-4 animate-spin" />}
            {updating ? "Updating…" : "Apply"}
          </button>
          {updateMsg && (
            <p
              className={`text-sm ${updateMsg.includes("success") ? "text-green-600" : "text-red-600"}`}
            >
              {updateMsg}
            </p>
          )}
        </div>
        {newStatus === "CANCELLED" && booking.paymentStatus === "PAID" && (
          <p className="text-xs text-amber-600 mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Cancelling a paid booking will trigger an automatic Razorpay refund.
          </p>
        )}
      </div>
    </div>
  );
}
