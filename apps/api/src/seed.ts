import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  const experts = await Promise.all([
    prisma.expert.upsert({
      where: { email: "rajesh.kumar@example.com" },
      update: {},
      create: {
        fullName: "Rajesh Kumar",
        email: "rajesh.kumar@example.com",
        phone: "9876543210",
        qualification: "B.Sc Agriculture",
        domain: "Crop Disease Management",
        yearsOfExp: 12,
        visitRate: 500,
        passwordHash,
        locality: "Sector 12",
        district: "Ludhiana",
        state: "Punjab",
        pincode: "141001",
      },
    }),
    prisma.expert.upsert({
      where: { email: "priya.sharma@example.com" },
      update: {},
      create: {
        fullName: "Priya Sharma",
        email: "priya.sharma@example.com",
        phone: "9123456780",
        qualification: "M.Sc Soil Science",
        domain: "Soil Health & Fertility",
        yearsOfExp: 8,
        visitRate: 400,
        passwordHash,
        locality: "Civil Lines",
        district: "Jaipur",
        state: "Rajasthan",
        pincode: "302006",
      },
    }),
    prisma.expert.upsert({
      where: { email: "suresh.patel@example.com" },
      update: {},
      create: {
        fullName: "Suresh Patel",
        email: "suresh.patel@example.com",
        phone: "9988776655",
        qualification: "Ph.D Agronomy",
        domain: "Irrigation & Water Management",
        yearsOfExp: 15,
        visitRate: 700,
        passwordHash,
        locality: "Navrangpura",
        district: "Ahmedabad",
        state: "Gujarat",
        pincode: "380009",
      },
    }),
    prisma.expert.upsert({
      where: { email: "anita.verma@example.com" },
      update: {},
      create: {
        fullName: "Anita Verma",
        email: "anita.verma@example.com",
        phone: "9001122334",
        qualification: "B.Sc Horticulture",
        domain: "Vegetable & Fruit Cultivation",
        yearsOfExp: 6,
        visitRate: 350,
        passwordHash,
        locality: "Koramangala",
        district: "Bangalore",
        state: "Karnataka",
        pincode: "560034",
      },
    }),
  ]);

  const farmers = await Promise.all([
    prisma.farmer.upsert({
      where: { email: "mohan.singh@example.com" },
      update: {},
      create: {
        fullName: "Mohan Singh",
        email: "mohan.singh@example.com",
        phone: "9812345678",
        passwordHash,
        locality: "Village Raipur",
        district: "Amritsar",
        state: "Punjab",
        pincode: "143001",
      },
    }),
    prisma.farmer.upsert({
      where: { email: "ramesh.yadav@example.com" },
      update: {},
      create: {
        fullName: "Ramesh Yadav",
        email: "ramesh.yadav@example.com",
        phone: "9765432109",
        passwordHash,
        locality: "Village Baroli",
        district: "Agra",
        state: "Uttar Pradesh",
        pincode: "282001",
      },
    }),
    prisma.farmer.upsert({
      where: { email: "kavita.devi@example.com" },
      update: {},
      create: {
        fullName: "Kavita Devi",
        email: "kavita.devi@example.com",
        phone: "9654321098",
        passwordHash,
        locality: "Village Khera",
        district: "Nashik",
        state: "Maharashtra",
        pincode: "422001",
      },
    }),
  ]);

  // Past confirmed booking with payment
  const booking1 = await prisma.booking.upsert({
    where: { id: "seed-booking-1" },
    update: {},
    create: {
      id: "seed-booking-1",
      farmerId: farmers[0]!.id,
      expertId: experts[0]!.id,
      visitDate: new Date("2026-04-10T10:00:00Z"),
      status: "CONFIRMED",
      amount: 500,
      paymentStatus: "PAID",
      razorpayOrderId: "order_seed_001",
      razorpayPaymentId: "pay_seed_001",
    },
  });

  // Pending booking
  await prisma.booking.upsert({
    where: { id: "seed-booking-2" },
    update: {},
    create: {
      id: "seed-booking-2",
      farmerId: farmers[1]!.id,
      expertId: experts[1]!.id,
      visitDate: new Date("2026-05-05T09:00:00Z"),
      status: "PENDING",
      amount: 400,
      paymentStatus: "UNPAID",
    },
  });

  // Cancelled booking
  await prisma.booking.upsert({
    where: { id: "seed-booking-3" },
    update: {},
    create: {
      id: "seed-booking-3",
      farmerId: farmers[2]!.id,
      expertId: experts[2]!.id,
      visitDate: new Date("2026-04-20T11:00:00Z"),
      status: "CANCELLED",
      amount: 700,
      paymentStatus: "REFUNDED",
    },
  });

  // Completed bookings for seed reviews
  const reviewBooking1 = await prisma.booking.upsert({
    where: { id: "seed-booking-4" },
    update: {},
    create: {
      id: "seed-booking-4",
      farmerId: farmers[0]!.id,
      expertId: experts[0]!.id,
      visitDate: new Date("2026-03-15T10:00:00Z"),
      status: "COMPLETED",
      amount: 500,
      paymentStatus: "PAID",
      razorpayOrderId: "order_seed_004",
      razorpayPaymentId: "pay_seed_004",
    },
  });

  const reviewBooking2 = await prisma.booking.upsert({
    where: { id: "seed-booking-5" },
    update: {},
    create: {
      id: "seed-booking-5",
      farmerId: farmers[1]!.id,
      expertId: experts[3]!.id,
      visitDate: new Date("2026-03-20T09:00:00Z"),
      status: "COMPLETED",
      amount: 350,
      paymentStatus: "PAID",
      razorpayOrderId: "order_seed_005",
      razorpayPaymentId: "pay_seed_005",
    },
  });

  // Reviews for completed bookings
  await prisma.review.upsert({
    where: { id: "seed-review-1" },
    update: {},
    create: {
      id: "seed-review-1",
      bookingId: reviewBooking1.id,
      farmerId: farmers[0]!.id,
      expertId: experts[0]!.id,
      rating: 5,
      comment:
        "Rajesh was very knowledgeable about crop disease. Identified the issue quickly and suggested the right treatment. Highly recommend!",
    },
  });

  await prisma.review.upsert({
    where: { id: "seed-review-2" },
    update: {},
    create: {
      id: "seed-review-2",
      bookingId: reviewBooking2.id,
      farmerId: farmers[1]!.id,
      expertId: experts[3]!.id,
      rating: 4,
      comment:
        "Good advice on vegetable cultivation. Would have liked more details on pest control.",
    },
  });

  console.log(`Seeded:`);
  console.log(`  ${experts.length} experts`);
  console.log(`  ${farmers.length} farmers`);
  console.log(`  3 bookings`);
  console.log(`  2 reviews`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
