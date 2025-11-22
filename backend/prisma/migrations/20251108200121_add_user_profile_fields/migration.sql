-- AlterTable
ALTER TABLE "CategoryFeatureCard" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "addressLine" TEXT,
ADD COLUMN     "district" TEXT,
ADD COLUMN     "neighborhood" TEXT,
ADD COLUMN     "postalCode" TEXT,
ADD COLUMN     "province" TEXT;

-- AlterTable
ALTER TABLE "ServiceOffering" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isEmployer" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "serviceAreas" "CategoryGroup"[] DEFAULT ARRAY[]::"CategoryGroup"[];
