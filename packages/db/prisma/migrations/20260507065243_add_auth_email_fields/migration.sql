/*
  Warnings:

  - A unique constraint covering the columns `[emailVerificationToken]` on the table `Expert` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Expert" ADD COLUMN     "emailVerificationExp" TIMESTAMP(3),
ADD COLUMN     "emailVerificationToken" TEXT,
ADD COLUMN     "isVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "passwordResetOtp" TEXT,
ADD COLUMN     "passwordResetOtpExp" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Farmer" ADD COLUMN     "passwordResetOtp" TEXT,
ADD COLUMN     "passwordResetOtpExp" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Expert_emailVerificationToken_key" ON "Expert"("emailVerificationToken");
