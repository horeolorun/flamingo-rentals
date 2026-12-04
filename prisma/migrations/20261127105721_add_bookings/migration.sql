-- CreateEnum
CREATE TYPE "BookingCancellationActor" AS ENUM ('CUSTOMER', 'VENDOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'PROCESSING', 'REFUNDED', 'FAILED');

-- DropForeignKey
ALTER TABLE "Statement" DROP CONSTRAINT "statement_wallet_fk";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "cancellationReason" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" "BookingCancellationActor",
ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "refundAmountKobo" INTEGER,
ADD COLUMN     "refundReference" TEXT,
ADD COLUMN     "refundRequestedAt" TIMESTAMP(3),
ADD COLUMN     "refundStatus" "RefundStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
ADD COLUMN     "refundedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "totalQuantity" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "Booking_listingId_status_startDate_endDate_idx" ON "Booking"("listingId", "status", "startDate", "endDate");
