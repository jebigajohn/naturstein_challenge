import { test, expect } from "@playwright/test";

test.describe("API Routes", () => {
  test("GET /api/categories returns categories with services", async ({ request }) => {
    const res = await request.get("/api/categories");
    expect(res.status()).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);

    const cat = data[0];
    expect(cat).toHaveProperty("name");
    expect(cat).toHaveProperty("services");
    expect(Array.isArray(cat.services)).toBe(true);
  });

  test("GET /api/employees returns active employees", async ({ request }) => {
    const res = await request.get("/api/employees");
    expect(res.status()).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(4);

    const emp = data[0];
    expect(emp).toHaveProperty("name");
    expect(emp).toHaveProperty("profession");
  });

  test("GET /api/appointments requires date param", async ({ request }) => {
    const res = await request.get("/api/appointments");
    expect(res.status()).toBe(400);
  });

  test("GET /api/appointments returns blocked slots", async ({ request }) => {
    const res = await request.get("/api/appointments?date=2026-12-25");
    expect(res.status()).toBe(200);

    const data = await res.json();
    expect(data).toHaveProperty("blockedSlots");
    expect(Array.isArray(data.blockedSlots)).toBe(true);
  });

  test("POST /api/appointments creates appointment", async ({ request }) => {
    // Use a far-future unique date to avoid conflicts
    const dateStr = "2026-11-10";

    const catRes = await request.get("/api/categories");
    const cats = await catRes.json();
    const serviceId = cats[0].services[0].id;

    const empRes = await request.get("/api/employees");
    const emps = await empRes.json();
    const employeeId = emps[0].id;

    const res = await request.post("/api/appointments", {
      data: {
        serviceId,
        employeeId,
        customerName: "API Test",
        customerEmail: "api@test.de",
        date: dateStr,
        startTime: "11:00",
      },
    });
    expect(res.status()).toBe(201);

    const appt = await res.json();
    expect(appt.customerName).toBe("API Test");
    expect(appt.status).toBe("confirmed");
  });

  test("POST /api/appointments returns 409 on conflict", async ({ request }) => {
    const dateStr = "2026-11-11";

    const catRes = await request.get("/api/categories");
    const cats = await catRes.json();
    const serviceId = cats[0].services[0].id;

    const empRes = await request.get("/api/employees");
    const emps = await empRes.json();
    const employeeId = emps[0].id;

    // Book first
    await request.post("/api/appointments", {
      data: {
        serviceId,
        employeeId,
        customerName: "Conflict 1",
        customerEmail: "c1@test.de",
        date: dateStr,
        startTime: "09:00",
      },
    });

    // Try overlapping booking
    const res = await request.post("/api/appointments", {
      data: {
        serviceId,
        employeeId,
        customerName: "Conflict 2",
        customerEmail: "c2@test.de",
        date: dateStr,
        startTime: "09:30", // overlaps with 60-min service at 09:00
      },
    });
    expect(res.status()).toBe(409);
  });

  test("POST /api/appointments rejects missing fields", async ({ request }) => {
    const res = await request.post("/api/appointments", {
      data: { serviceId: 1 },
    });
    expect(res.status()).toBe(400);
  });
});
