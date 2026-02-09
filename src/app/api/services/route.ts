import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId");

  const services = await prisma.service.findMany({
    where: {
      isActive: true,
      ...(categoryId ? { categoryId: Number(categoryId) } : {}),
    },
    include: { category: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(services);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const service = await prisma.service.create({
    data: {
      categoryId: body.categoryId,
      name: body.name,
      description: body.description || null,
      durationMinutes: body.durationMinutes,
      price: body.price ?? 0,
      isActive: body.isActive ?? true,
    },
  });
  return NextResponse.json(service, { status: 201 });
}
