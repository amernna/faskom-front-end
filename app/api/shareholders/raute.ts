import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const shareholders = await prisma.investorTransaction.findMany({
      where: {
        transaction_type: 'SHAREHOLDER', 
      },
      orderBy: {
        name: 'asc', 
      },
    });
    return NextResponse.json(shareholders);
  } catch (error) {
    console.error("Gagal mengambil data shareholders:", error);
    return NextResponse.json(
      { message: "Error saat mengambil data dari database" },
      { status: 500 }
    );
  }
}