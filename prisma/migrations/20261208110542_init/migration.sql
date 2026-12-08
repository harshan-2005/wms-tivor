-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'SUPERVISOR', 'OPERATOR');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('PURCHASE', 'SALES', 'TRANSFER');

-- CreateEnum
CREATE TYPE "Direction" AS ENUM ('IN', 'OUT');

-- CreateTable
CREATE TABLE "Bridge" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Bridge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MachineSettings" (
    "id" SERIAL NOT NULL,
    "machineName" TEXT NOT NULL,
    "w1ComPort" TEXT,
    "w1BaudRate" INTEGER,
    "w1DataBits" INTEGER,
    "w1Parity" TEXT,
    "w1StopBits" DOUBLE PRECISION,
    "w1OutputFormat" TEXT,
    "w2ComPort" TEXT,
    "w2BaudRate" INTEGER,
    "w2DataBits" INTEGER,
    "w2Parity" TEXT,
    "w2StopBits" DOUBLE PRECISION,
    "w2OutputFormat" TEXT,
    "camera1Address" TEXT,
    "camera1Port" INTEGER,
    "camera2Address" TEXT,
    "camera2Port" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MachineSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'OPERATOR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeighingEntry" (
    "id" SERIAL NOT NULL,
    "billNumber" TEXT,
    "vehicleNumber" TEXT NOT NULL,
    "transactionType" "TransactionType" NOT NULL,
    "direction" "Direction" NOT NULL,
    "vendorOrCustomer" TEXT,
    "eWayBillNo" TEXT,
    "remarks" TEXT,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "cameraImagePath" TEXT,

    CONSTRAINT "WeighingEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeighingLine" (
    "id" SERIAL NOT NULL,
    "serialNo" INTEGER NOT NULL,
    "weighingEntryId" INTEGER NOT NULL,
    "materialType" TEXT NOT NULL,
    "materialName" TEXT NOT NULL,
    "bridgeId" INTEGER NOT NULL,
    "grossWeight" DOUBLE PRECISION,
    "tareWeight" DOUBLE PRECISION,
    "materialWeight" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeighingLine_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Bridge_name_key" ON "Bridge"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MachineSettings_machineName_key" ON "MachineSettings"("machineName");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- AddForeignKey
ALTER TABLE "WeighingEntry" ADD CONSTRAINT "WeighingEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeighingLine" ADD CONSTRAINT "WeighingLine_weighingEntryId_fkey" FOREIGN KEY ("weighingEntryId") REFERENCES "WeighingEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeighingLine" ADD CONSTRAINT "WeighingLine_bridgeId_fkey" FOREIGN KEY ("bridgeId") REFERENCES "Bridge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
