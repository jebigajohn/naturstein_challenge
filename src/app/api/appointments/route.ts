import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// All available time slots
const ALL_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
];

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function getBlockedSlots(
  appointments: { startTime: string; service: { durationMinutes: number } }[]
): string[] {
  const blocked = new Set<string>();
  for (const appt of appointments) {
    const start = timeToMinutes(appt.startTime);
    const end = start + appt.service.durationMinutes;
    for (const slot of ALL_SLOTS) {
      const slotMin = timeToMinutes(slot);
      // A slot is blocked if it falls within [start, end)
      if (slotMin >= start && slotMin < end) {
        blocked.add(slot);
      }
    }
  }
  return Array.from(blocked).sort();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const employeeId = searchParams.get("employeeId");

  if (!date) {
    return NextResponse.json({ error: "date parameter required" }, { status: 400 });
  }

  const where: Record<string, unknown> = {
    date: new Date(date),
    status: "confirmed",
  };
  if (employeeId) {
    where.employeeId = Number(employeeId);
  }

  const appointments = await prisma.appointment.findMany({
    where,
    select: { startTime: true, service: { select: { durationMinutes: true } } },
  });

  return NextResponse.json({ blockedSlots: getBlockedSlots(appointments) });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { serviceId, employeeId, customerName, customerEmail, customerPhone, date, startTime, notes } = body;

  if (!serviceId || !customerName || !customerEmail || !date || !startTime) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Get service duration for conflict check
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // Check for conflicts with existing appointments for the same employee
  if (employeeId) {
    const existing = await prisma.appointment.findMany({
      where: {
        date: new Date(date),
        employeeId: employeeId,
        status: "confirmed",
      },
      include: { service: { select: { durationMinutes: true } } },
    });

    const newStart = timeToMinutes(startTime);
    const newEnd = newStart + service.durationMinutes;

    for (const appt of existing) {
      const existStart = timeToMinutes(appt.startTime);
      const existEnd = existStart + appt.service.durationMinutes;
      // Overlap if newStart < existEnd AND newEnd > existStart
      if (newStart < existEnd && newEnd > existStart) {
        return NextResponse.json(
          { error: "Dieser Zeitraum ist bereits belegt. Bitte wählen Sie eine andere Uhrzeit." },
          { status: 409 }
        );
      }
    }
  }

  const appointment = await prisma.appointment.create({
    data: {
      serviceId,
      employeeId: employeeId || null,
      customerName,
      customerEmail,
      customerPhone: customerPhone || null,
      date: new Date(date),
      startTime,
      notes: notes || null,
      status: "confirmed",
    },
  });

  return NextResponse.json(appointment, { status: 201 });
}
