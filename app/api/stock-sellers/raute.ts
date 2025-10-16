import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const sellers = await prisma.investorTransaction.findMany({
      where: {
        transaction_type: 'SELLER', 
      },
    });
    return NextResponse.json(sellers);
  } catch (error) {
    return NextResponse.json({ message: "Error fetching sellers" }, { status: 500 });
  }
}