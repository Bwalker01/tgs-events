/*
  Warnings:

  - You are about to drop the column `defaultDay` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `defaultSpaceId` on the `Game` table. All the data in the column will be lost.
  - You are about to drop the column `defaultTime` on the `Game` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Game" DROP CONSTRAINT "Game_defaultSpaceId_fkey";

-- AlterTable
ALTER TABLE "Game" DROP COLUMN "defaultDay",
DROP COLUMN "defaultSpaceId",
DROP COLUMN "defaultTime";
