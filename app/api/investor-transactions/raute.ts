import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const transactions = await prisma.investorTransaction.findMany({
      orderBy: {
        date: 'desc', 
      },
    });
    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Gagal mengambil data transaksi:", error);
    return NextResponse.json(
      { message: "Error saat mengambil data dari database" },
      { status: 500 }
    );
  }
}