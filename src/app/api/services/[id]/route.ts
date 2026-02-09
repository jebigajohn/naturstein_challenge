import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const service = await prisma.service.findUnique({
    where: { id: Number(id) },
    include: { category: true },
  });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json(service);
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const service = await prisma.service.update({
    where: { id: Number(id) },
    data: {
      categoryId: body.categoryId,
      name: body.name,
      description: body.description,
      durationMinutes: body.durationMinutes,
      price: body.price,
      isActive: body.isActive,
    },
  });
  return NextResponse.json(service);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.service.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
