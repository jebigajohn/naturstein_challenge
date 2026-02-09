"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

type Service = {
  id: number;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: string;
};

type Category = {
  id: number;
  name: string;
  description: string | null;
  services: Service[];
};

type Employee = {
  id: number;
  name: string;
  profession: string;
};

type BookingForm = {
  serviceId: number;
  employeeId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  startTime: string;
  notes: string;
};

const STEPS = ["Kategorie", "Dienstleistung", "Mitarbeiter", "Termin", "Bestätigung"];

const ALL_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00",
];

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export default function BookingPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [blockedSlots, setBlockedSlots] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState<BookingForm>({
    serviceId: 0,
    employeeId: null,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    date: "",
    startTime: "",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/employees").then((r) => r.json()),
    ]).then(([cats, emps]) => {
      setCategories(cats);
      setEmployees(emps);
      setLoading(false);
    });
  }, []);

  const fetchBlockedSlots = useCallback(
    async (date: string, employeeId: number | null) => {
      if (!date) return;
      const params = new URLSearchParams({ date });
      if (employeeId) params.set("employeeId", String(employeeId));
      const res = await fetch(`/api/appointments?${params}`);
      const data = await res.json();
      setBlockedSlots(data.blockedSlots || []);
    },
    []
  );

  // Check if a slot is available considering service duration
  const isSlotAvailable = useCallback(
    (slot: string) => {
      if (!selectedService) return true;
      const slotStart = timeToMinutes(slot);
      const slotEnd = slotStart + selectedService.durationMinutes;
      // Check if any blocked slot falls within [slotStart, slotEnd)
      for (const blocked of blockedSlots) {
        const blockedMin = timeToMinutes(blocked);
        if (blockedMin >= slotStart && blockedMin < slotEnd) {
          return false;
        }
      }
      // Also check if the service would extend past 16:30 (end of day)
      if (slotEnd > timeToMinutes("16:30")) return false;
      return true;
    },
    [blockedSlots, selectedService]
  );

  const selectCategory = (cat: Category) => {
    setSelectedCategory(cat);
    setStep(1);
  };

  const selectService = (svc: Service) => {
    setSelectedService(svc);
    setForm((f) => ({ ...f, serviceId: svc.id }));
    setStep(2);
  };

  const selectEmployee = (emp: Employee | null) => {
    setSelectedEmployee(emp);
    setForm((f) => ({ ...f, employeeId: emp?.id || null }));
    setStep(3);
  };

  const handleDateChange = (date: string) => {
    setForm((f) => ({ ...f, date, startTime: "" }));
    fetchBlockedSlots(date, form.employeeId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: form.serviceId,
          employeeId: form.employeeId,
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          date: form.date,
          startTime: form.startTime,
          notes: form.notes,
        }),
      });

      if (res.status === 409) {
        const data = await res.json();
        setSubmitError(data.error);
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        setSubmitError("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setStep(4);
    } catch {
      setSubmitError("Verbindungsfehler. Bitte versuchen Sie es erneut.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep(0);
    setSelectedCategory(null);
    setSelectedService(null);
    setSelectedEmployee(null);
    setBlockedSlots([]);
    setSubmitError("");
    setForm({
      serviceId: 0,
      employeeId: null,
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      date: "",
      startTime: "",
      notes: "",
    });
    setSubmitted(false);
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-stone-500">Laden...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Header */}
      <header className="bg-stone-800 text-white">
        <div className="max-w-4xl mx-auto px-6 py-6 text-center">
          <h1 className="text-3xl font-serif font-semibold tracking-wide">Naturstein Valentin</h1>
          <p className="text-stone-300 mt-1 text-sm tracking-wider uppercase">Grabsteine & Gedenkstätten</p>
        </div>
      </header>

      {/* Progress */}
      <div className="max-w-4xl mx-auto px-6 pt-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  i <= step
                    ? "bg-stone-700 text-white"
                    : "bg-stone-200 text-stone-500"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`text-sm hidden sm:inline ${
                  i <= step ? "text-stone-800 font-medium" : "text-stone-400"
                }`}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`w-8 h-px ${i < step ? "bg-stone-700" : "bg-stone-300"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 pb-16 flex-1">
        {submitted ? (
          /* Confirmation */
          <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
              &#10003;
            </div>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2">
              Ihr Termin ist bestätigt
            </h2>
            <p className="text-stone-600 mb-6">
              Vielen Dank! Wir freuen uns auf Ihren Besuch.
            </p>
            <div className="bg-stone-50 rounded-lg p-5 inline-block text-left text-sm space-y-2 mb-6">
              <p><span className="font-medium text-stone-700">Dienstleistung:</span> {selectedService?.name}</p>
              <p><span className="font-medium text-stone-700">Dauer:</span> {selectedService?.durationMinutes} Min.</p>
              {selectedEmployee && (
                <p><span className="font-medium text-stone-700">Mitarbeiter:</span> {selectedEmployee.name}</p>
              )}
              <p><span className="font-medium text-stone-700">Datum:</span> {new Date(form.date).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
              <p><span className="font-medium text-stone-700">Uhrzeit:</span> {form.startTime} Uhr</p>
              <hr className="border-stone-200" />
              <p><span className="font-medium text-stone-700">Name:</span> {form.customerName}</p>
              <p><span className="font-medium text-stone-700">E-Mail:</span> {form.customerEmail}</p>
              {form.customerPhone && (
                <p><span className="font-medium text-stone-700">Telefon:</span> {form.customerPhone}</p>
              )}
              {form.notes && (
                <p><span className="font-medium text-stone-700">Anmerkungen:</span> {form.notes}</p>
              )}
            </div>
            <div>
              <button
                onClick={reset}
                className="bg-stone-700 text-white px-6 py-2 rounded hover:bg-stone-600 text-sm"
              >
                Neuen Termin buchen
              </button>
            </div>
          </div>
        ) : step === 0 ? (
          /* Step 1: Category */
          <div>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2 text-center">
              Wählen Sie einen Bereich
            </h2>
            <p className="text-stone-500 text-center mb-8">
              In welchem Bereich können wir Ihnen behilflich sein?
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => selectCategory(cat)}
                  className="bg-white rounded-lg shadow-sm border border-stone-200 p-6 text-left hover:border-stone-400 hover:shadow transition-all"
                >
                  <h3 className="text-lg font-semibold text-stone-800 mb-2">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-sm text-stone-500">{cat.description}</p>
                  )}
                  <p className="text-xs text-stone-400 mt-3">
                    {cat.services.length} {cat.services.length === 1 ? "Leistung" : "Leistungen"}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : step === 1 ? (
          /* Step 2: Service */
          <div>
            <button
              onClick={() => setStep(0)}
              className="text-sm text-stone-500 hover:text-stone-700 mb-4 inline-block"
            >
              &larr; Zurück
            </button>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2 text-center">
              {selectedCategory?.name}
            </h2>
            <p className="text-stone-500 text-center mb-8">
              Wählen Sie eine Dienstleistung aus
            </p>
            <div className="space-y-3 max-w-2xl mx-auto">
              {selectedCategory?.services.map((svc) => (
                <button
                  key={svc.id}
                  onClick={() => selectService(svc)}
                  className="w-full bg-white rounded-lg shadow-sm border border-stone-200 p-5 text-left hover:border-stone-400 hover:shadow transition-all flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-stone-800">{svc.name}</h3>
                    {svc.description && (
                      <p className="text-sm text-stone-500 mt-1">{svc.description}</p>
                    )}
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="text-sm text-stone-600">{svc.durationMinutes} Min.</p>
                    <p className="text-sm text-stone-500">
                      {Number(svc.price) === 0 ? "Kostenlos" : `${svc.price} €`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : step === 2 ? (
          /* Step 3: Employee */
          <div>
            <button
              onClick={() => setStep(1)}
              className="text-sm text-stone-500 hover:text-stone-700 mb-4 inline-block"
            >
              &larr; Zurück
            </button>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2 text-center">
              Mitarbeiter wählen
            </h2>
            <p className="text-stone-500 text-center mb-8">
              Bei wem möchten Sie Ihren Termin wahrnehmen?
            </p>
            <div className="grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
              <button
                onClick={() => selectEmployee(null)}
                className="bg-white rounded-lg shadow-sm border border-stone-200 p-5 text-left hover:border-stone-400 hover:shadow transition-all"
              >
                <h3 className="font-semibold text-stone-800">Keine Präferenz</h3>
                <p className="text-sm text-stone-500 mt-1">Nächster verfügbarer Mitarbeiter</p>
              </button>
              {employees.map((emp) => (
                <button
                  key={emp.id}
                  onClick={() => selectEmployee(emp)}
                  className="bg-white rounded-lg shadow-sm border border-stone-200 p-5 text-left hover:border-stone-400 hover:shadow transition-all"
                >
                  <h3 className="font-semibold text-stone-800">{emp.name}</h3>
                  <p className="text-sm text-stone-500 mt-1">{emp.profession}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Step 4: Date/Time + Contact */
          <div>
            <button
              onClick={() => setStep(2)}
              className="text-sm text-stone-500 hover:text-stone-700 mb-4 inline-block"
            >
              &larr; Zurück
            </button>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2 text-center">
              Termin vereinbaren
            </h2>
            <p className="text-stone-500 text-center mb-8">
              <span className="font-medium text-stone-700">{selectedService?.name}</span> — {selectedService?.durationMinutes} Min.
              {selectedEmployee && (
                <span className="text-stone-500"> — mit {selectedEmployee.name}</span>
              )}
            </p>
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-lg shadow-sm border border-stone-200 p-6 space-y-4 max-w-2xl mx-auto"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Wunschdatum *
                  </label>
                  <input
                    type="date"
                    required
                    min={minDate}
                    value={form.date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Wunschuhrzeit *
                  </label>
                  <select
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                  >
                    <option value="">Bitte wählen</option>
                    {ALL_SLOTS.map((t) => {
                      const available = isSlotAvailable(t);
                      return (
                        <option key={t} value={t} disabled={!available}>
                          {t} Uhr{!available ? " — belegt" : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Vollständiger Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                  placeholder="Max Mustermann"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    E-Mail-Adresse *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                    placeholder="max@beispiel.de"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">
                    Telefon (optional)
                  </label>
                  <input
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                    placeholder="0123 456789"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Anmerkungen (optional)
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full border border-stone-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                  placeholder="Gibt es etwas, das wir im Vorfeld wissen sollten?"
                />
              </div>
              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {submitError}
                </div>
              )}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-stone-700 text-white py-3 rounded hover:bg-stone-600 font-medium disabled:opacity-50"
                >
                  {submitting ? "Wird gebucht..." : "Termin buchen"}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-stone-800 text-stone-400 py-6">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-between text-xs">
          <p>Naturstein Valentin</p>
          <Link href="/admin" className="hover:text-white">
            Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}
