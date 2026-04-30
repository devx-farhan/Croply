export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";
export type BookingType = "FIELD_VISIT" | "CALL";
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export interface BookingListItem {
  id: string;
  visitDate: string;
  status: BookingStatus;
  bookingType: BookingType;
  paymentStatus: PaymentStatus;
  amount: number;
  createdAt: string;
  farmer: { id: string; fullName: string; phone: string; email: string; profilePicUrl: string | null };
  expert: { id: string; fullName: string; domain: string; phone: string; email: string; profilePicUrl: string | null };
}

export interface BookingDetail {
  id: string;
  visitDate: string;
  status: BookingStatus;
  bookingType: BookingType;
  paymentStatus: PaymentStatus;
  amount: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  updatedAt: string;
  farmer: {
    id: string; fullName: string; email: string; phone: string; profilePicUrl: string | null;
    locality: string; district: string; state: string; pincode: string; createdAt: string;
  };
  expert: {
    id: string; fullName: string; email: string; phone: string; profilePicUrl: string | null;
    domain: string; qualification: string; yearsOfExp: number;
    visitRate: number; callRate: number;
    locality: string; district: string; state: string; pincode: string; createdAt: string;
  };
}

export interface BookingsResponse {
  bookings: BookingListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Expert {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  visitRate: number;
  callRate: number;
  locality: string;
  district: string;
  state: string;
  profilePicUrl: string | null;
  createdAt: string;
  totalBookings: number;
  totalEarnings: number;
  avgRating: number | null;
}

export interface ExpertsResponse {
  experts: Expert[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Farmer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  locality: string;
  district: string;
  state: string;
  profilePicUrl: string | null;
  createdAt: string;
  totalBookings: number;
  totalSpent: number;
}

export interface FarmersResponse {
  farmers: Farmer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type PayoutStatus = "REQUESTED" | "PAID";

export interface Payout {
  id: string;
  amount: number;
  status: PayoutStatus;
  note: string | null;
  createdAt: string;
  paidAt: string | null;
  expert: { id: string; fullName: string; email: string; domain: string };
}

export interface PayoutsResponse {
  payouts: Payout[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  pendingAmount: number;
  totalPaidOut: number;
}

export interface AnalyticsResponse {
  overview: {
    totalBookings: number;
    totalRevenue: number;
    confirmedBookings: number;
    pendingBookings: number;
    cancelledBookings: number;
    callBookings: number;
    visitBookings: number;
  };
  revenueByMonth: { month: string; revenue: number; bookings: number }[];
  topExperts: { id: string; fullName: string; domain: string; totalEarnings: number; totalBookings: number }[];
}
