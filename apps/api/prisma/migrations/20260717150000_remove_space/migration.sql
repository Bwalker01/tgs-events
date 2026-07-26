-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "Event_spaceId_fkey";

-- AlterTable
ALTER TABLE "Event" DROP COLUMN "spaceId";

-- DropTable
DROP TABLE "Space";
