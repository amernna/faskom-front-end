-- CreateTable
CREATE TABLE "investorData" (
    "id" SERIAL NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "nama" TEXT NOT NULL,
    "norek" TEXT,
    "sid" TEXT,
    "jumlah" DOUBLE PRECISION NOT NULL,
    "created_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "investorData_pkey" PRIMARY KEY ("id")
);
