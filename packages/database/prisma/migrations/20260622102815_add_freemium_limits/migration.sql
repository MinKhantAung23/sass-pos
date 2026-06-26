-- AlterTable
ALTER TABLE "subscription_plans" ADD COLUMN     "allowEmailReceipts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "allowImages" BOOLEAN NOT NULL DEFAULT false;
