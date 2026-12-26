-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'FREELANCER', 'EMPLOYEE', 'OTHER');

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "organisation" VARCHAR(80),
    "work" VARCHAR(80),
    "name" VARCHAR(60),
    "email" VARCHAR(120),
    "emailOptIn" BOOLEAN NOT NULL DEFAULT false,
    "tools" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SurveyResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SurveyResponse_deviceId_key" ON "SurveyResponse"("deviceId");
