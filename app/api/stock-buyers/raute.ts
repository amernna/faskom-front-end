import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const buyers = await prisma.investorTransaction.findMany({
      where: {
        transaction_type: 'BUYER', 
      },
    });
    return NextResponse.json(buyers);
  } catch (error) {
    return NextResponse.json({ message: "Error fetching buyers" }, { status: 500 });
  }
}