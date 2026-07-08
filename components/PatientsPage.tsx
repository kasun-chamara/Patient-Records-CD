"use client";

import { useEffect, useState, useCallback } from "react";
import { IconStethoscope, IconSearch } from "@tabler/icons-react";
import { Patient, PatientDraft } from "@/lib/types";
import { patientApi } from "@/lib/patientApi";
import PatientForm, { emptyDraft } from "./PatientForm";
import PatientCard from "./PatientCard";

export default function PatientsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PatientDraft>(emptyDraft);

  const runSearch = useCallback(async (q: string) => {
    setLoading(true);
    const data = await patientApi.search(q);
    setResults(data);
    setLoading(false);
  }, []);

  // Debounced search so we're not hitting the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => runSearch(query), 250);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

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
    runSearch(query);
  };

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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_1fr]">
        <PatientForm
          draft={draft}
          isEditing={editingId !== null}
          saving={saving}
          onChange={setDraft}
          onSave={handleSave}
          onCancel={resetForm}
        />

        <div className="rounded-card border border-sage-200 bg-panel p-5">
          <div className="mb-4 flex items-center gap-2 rounded-[10px] border border-sage-200 bg-paper px-3 py-2">
            <IconSearch size={16} className="text-ink/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or ID number"
              className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-ink/40"
            />
          </div>

          <div className="flex flex-col gap-3">
            {loading && (
              <p className="py-8 text-center text-[13px] text-ink/40">
                Searching...
              </p>
            )}

            {!loading && results.length === 0 && (
              <p className="py-8 text-center text-[13px] text-ink/40">
                {query
                  ? `No patients match "${query}".`
                  : "No patients yet. Add your first one on the left."}
              </p>
            )}

            {!loading &&
              results.map((patient, i) => (
                <PatientCard
                  key={patient.id}
                  patient={patient}
                  index={i}
                  isEditing={editingId === patient.id}
                  onEdit={startEdit}
                />
              ))}
          </div>
        </div>
      </div>
    </main>
  );
}
