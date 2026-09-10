-- AlterTable
ALTER TABLE "Notification" ALTER COLUMN "isRead" SET DEFAULT false;

-- CreateTable
CREATE TABLE "outBox" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "outBox_pkey" PRIMARY KEY ("id")
);
