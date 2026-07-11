"use client";

import { useEffect, useState, useCallback } from "react";
import { IconStethoscope, IconSearch, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Patient, PatientDraft } from "@/lib/types";
import { patientApi, PaginatedPatients } from "@/lib/patientApi";
import PatientForm, { emptyDraft } from "./PatientForm";
import PatientCard from "./PatientCard";

const PAGE_SIZE = 10;

export default function PatientsPage() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedPatients | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PatientDraft>(emptyDraft);

  const runSearch = useCallback(async (q: string, p: number) => {
    setLoading(true);
    const result = await patientApi.search(q, p, PAGE_SIZE);
    setData(result);
    setLoading(false);
  }, []);

  // Debounced search resets to page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      runSearch(query, 1);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  // Page change without debounce
  useEffect(() => {
    if (page !== 1) {
      runSearch(query, page);
    }
  }, [page]);

  const startEdit = (patient: Patient) => {
    setEditingId(patient.id);
    const { id, ...rest } = patient;
    setDraft(rest);
  };

  const resetForm = () => {
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editingId) {
      await patientApi.update(editingId, draft);
    } else {
      await patientApi.create(draft);
    }
    setSaving(false);
    resetForm();
    runSearch(query, page);
  };

  const totalPages = data?.totalPages ?? 1;

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-clinic-50">
          <IconStethoscope size={20} className="text-clinic-600" />
        </div>
        <div>
          <h1 className="font-display text-[20px] font-medium text-ink">
            Patient records
          </h1>
          <p className="text-[13px] text-ink/50">City general clinic</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.05fr_1fr]">
        <PatientForm
          draft={draft}
          isEditing={editingId !== null}
          saving={saving}
          onChange={setDraft}
          onSave={handleSave}
          onCancel={resetForm}
        />

        <div className="rounded-card flex max-h-[calc(100vh-8rem)] flex-col border border-sage-200 bg-panel p-5">
          <div className="mb-4 flex items-center gap-2 rounded-[10px] border border-sage-200 bg-paper px-3 py-2">
            <IconSearch size={16} className="text-ink/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or ID number"
              className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-ink/40"
            />
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
            {loading && (
              <p className="py-8 text-center text-[13px] text-ink/40">
                Searching...
              </p>
            )}

            {!loading && data && data.patients.length === 0 && (
              <p className="py-8 text-center text-[13px] text-ink/40">
                {query
                  ? `No patients match "${query}".`
                  : "No patients yet. Add your first one on the left."}
              </p>
            )}

            {!loading &&
              data?.patients.map((patient, i) => (
                <PatientCard
                  key={patient.id}
                  patient={patient}
                  index={(page - 1) * PAGE_SIZE + i}
                  isEditing={editingId === patient.id}
                  onEdit={startEdit}
                />
              ))}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-sage-100 pt-3">
                <p className="text-[12px] text-ink/40">
                  {data.total} patient{data.total !== 1 ? "s" : ""} &middot; page {data.page} of {data.totalPages}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="flex h-7 w-7 items-center justify-center rounded-[6px] text-ink/40 transition-colors hover:bg-sage-100 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                  >
                    <IconChevronLeft size={15} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`flex h-7 w-7 items-center justify-center rounded-[6px] text-[12px] transition-colors ${
                        p === page
                          ? "bg-clinic-500 text-white"
                          : "text-ink/50 hover:bg-sage-100 hover:text-ink"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="flex h-7 w-7 items-center justify-center rounded-[6px] text-ink/40 transition-colors hover:bg-sage-100 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                  >
                    <IconChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
