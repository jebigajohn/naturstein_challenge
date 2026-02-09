"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Service = {
  id: number;
  name: string;
  durationMinutes: number;
  price: string;
  isActive: boolean;
};

type Category = {
  id: number;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  services: Service[];
};

export default function AdminDashboard() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const deleteCategory = async (id: number) => {
    if (!confirm("Kategorie und alle zugehörigen Dienstleistungen wirklich löschen?")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    fetchData();
  };

  const deleteService = async (id: number) => {
    if (!confirm("Dienstleistung wirklich löschen?")) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-stone-500">Laden...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-stone-800 text-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Naturstein Valentin — Admin</h1>
          <Link href="/" className="text-stone-300 hover:text-white text-sm">
            Zur Buchungsseite
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold text-stone-800">Kategorien & Dienstleistungen</h2>
          <div className="flex gap-3">
            <Link
              href="/admin/categories/new"
              className="bg-stone-700 text-white px-4 py-2 rounded hover:bg-stone-600 text-sm"
            >
              + Kategorie
            </Link>
            <Link
              href="/admin/services/new"
              className="bg-amber-700 text-white px-4 py-2 rounded hover:bg-amber-600 text-sm"
            >
              + Dienstleistung
            </Link>
          </div>
        </div>

        {categories.length === 0 ? (
          <p className="text-stone-500">Keine Kategorien vorhanden.</p>
        ) : (
          <div className="space-y-6">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white rounded-lg shadow-sm border border-stone-200">
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-stone-800">{cat.name}</h3>
                    {cat.description && (
                      <p className="text-sm text-stone-500 mt-1">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/admin/categories/${cat.id}/edit`}
                      className="text-sm text-stone-600 hover:text-stone-800 px-3 py-1 border border-stone-300 rounded"
                    >
                      Bearbeiten
                    </Link>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="text-sm text-red-600 hover:text-red-800 px-3 py-1 border border-red-200 rounded"
                    >
                      Löschen
                    </button>
                  </div>
                </div>

                {cat.services.length > 0 ? (
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs text-stone-500 uppercase tracking-wider">
                        <th className="px-6 py-3">Dienstleistung</th>
                        <th className="px-6 py-3">Dauer</th>
                        <th className="px-6 py-3">Preis</th>
                        <th className="px-6 py-3 text-right">Aktionen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {cat.services.map((svc) => (
                        <tr key={svc.id} className="hover:bg-stone-50">
                          <td className="px-6 py-3 text-sm">{svc.name}</td>
                          <td className="px-6 py-3 text-sm text-stone-600">{svc.durationMinutes} Min.</td>
                          <td className="px-6 py-3 text-sm text-stone-600">
                            {Number(svc.price) === 0 ? "Kostenlos" : `${svc.price} €`}
                          </td>
                          <td className="px-6 py-3 text-right">
                            <Link
                              href={`/admin/services/${svc.id}/edit`}
                              className="text-sm text-stone-600 hover:text-stone-800 mr-3"
                            >
                              Bearbeiten
                            </Link>
                            <button
                              onClick={() => deleteService(svc.id)}
                              className="text-sm text-red-600 hover:text-red-800"
                            >
                              Löschen
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="px-6 py-4 text-sm text-stone-400">Keine Dienstleistungen in dieser Kategorie.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
