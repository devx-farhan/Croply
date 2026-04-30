-- CreateEnum
CREATE TYPE "BookingType" AS ENUM ('FIELD_VISIT', 'CALL');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "bookingType" "BookingType" NOT NULL DEFAULT 'FIELD_VISIT';

-- AlterTable
ALTER TABLE "Expert" ADD COLUMN     "callRate" INTEGER NOT NULL DEFAULT 0;
