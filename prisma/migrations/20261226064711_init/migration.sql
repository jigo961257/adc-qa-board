-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "text" VARCHAR(200) NOT NULL,
    "nickname" VARCHAR(20) NOT NULL,
    "deviceId" TEXT NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "answered" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Question_hidden_createdAt_idx" ON "Question"("hidden", "createdAt");
