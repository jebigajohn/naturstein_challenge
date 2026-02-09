"use client";

import { useEffect, useState } from "react";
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

type BookingForm = {
  serviceId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  startTime: string;
  notes: string;
};

const STEPS = ["Kategorie", "Dienstleistung", "Termin", "Bestätigung"];

export default function BookingPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [form, setForm] = useState<BookingForm>({
    serviceId: 0,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    date: "",
    startTime: "",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        setCategories(data);
        setLoading(false);
      });
  }, []);

  const selectCategory = (cat: Category) => {
    setSelectedCategory(cat);
    setStep(1);
  };

  const selectService = (svc: Service) => {
    setSelectedService(svc);
    setForm((f) => ({ ...f, serviceId: svc.id }));
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setStep(3);
  };

  const reset = () => {
    setStep(0);
    setSelectedCategory(null);
    setSelectedService(null);
    setForm({
      serviceId: 0,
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
          <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
              &#10003;
            </div>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2">
              Vielen Dank für Ihre Anfrage
            </h2>
            <p className="text-stone-600 mb-6">
              Wir haben Ihre Terminanfrage erhalten und werden uns in Kürze bei Ihnen melden.
            </p>
            <div className="bg-stone-50 rounded-lg p-5 inline-block text-left text-sm space-y-2 mb-6">
              <p><span className="font-medium text-stone-700">Dienstleistung:</span> {selectedService?.name}</p>
              <p><span className="font-medium text-stone-700">Dauer:</span> {selectedService?.durationMinutes} Min.</p>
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
        ) : (
          <div>
            <button
              onClick={() => setStep(1)}
              className="text-sm text-stone-500 hover:text-stone-700 mb-4 inline-block"
            >
              &larr; Zurück
            </button>
            <h2 className="text-2xl font-serif font-semibold text-stone-800 mb-2 text-center">
              Termin vereinbaren
            </h2>
            <p className="text-stone-500 text-center mb-8">
              <span className="font-medium text-stone-700">{selectedService?.name}</span> — {selectedService?.durationMinutes} Min.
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
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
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
                    {["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"].map(
                      (t) => (
                        <option key={t} value={t}>{t} Uhr</option>
                      )
                    )}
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
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-stone-700 text-white py-3 rounded hover:bg-stone-600 font-medium"
                >
                  Termin anfragen
                </button>
                <p className="text-xs text-stone-400 mt-2 text-center">
                  Wir bestätigen Ihren Termin per E-Mail.
                </p>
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
