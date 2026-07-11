"use client";

import { PatientDraft } from "@/lib/types";

const emptyDraft: PatientDraft = {
  name: "",
  age: "",
  address: "",
  idNo: "",
  phone: "",
  visit: "",
  diagnosis: "",
  note: "",
};

export { emptyDraft };

interface PatientFormProps {
  draft: PatientDraft;
  isEditing: boolean;
  saving: boolean;
  onChange: (draft: PatientDraft) => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function PatientForm({
  draft,
  isEditing,
  saving,
  onChange,
  onSave,
  onCancel,
}: PatientFormProps) {
  const set = <K extends keyof PatientDraft>(key: K, value: PatientDraft[K]) =>
    onChange({ ...draft, [key]: value });

  return (
    <div className="rounded-card border border-sage-200 bg-panel p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-[18px] font-medium text-ink">
          {isEditing ? "Edit patient" : "Add patient"}
        </h2>
        {isEditing && (
          <button
            onClick={onCancel}
            className="text-[12px] text-ink/50 underline-offset-2 hover:text-ink hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3.5">
        <div>
          <label className="field-label">Name</label>
          <input
            className="field-input"
            placeholder="e.g. K. Perera"
            value={draft.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Age</label>
            <input
              type="number"
              className="field-input"
              placeholder="34"
              value={draft.age}
              onChange={(e) =>
                set("age", e.target.value === "" ? "" : Number(e.target.value))
              }
            />
          </div>
          <div>
            <label className="field-label">ID no</label>
            <input
              className="field-input font-mono text-[13px]"
              placeholder="902345678V"
              value={draft.idNo}
              onChange={(e) => set("idNo", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="field-label">Address</label>
          <input
            className="field-input"
            placeholder="No, street, city"
            value={draft.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Phone number</label>
            <input
              className="field-input"
              placeholder="07X XXX XXXX"
              value={draft.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Visit date</label>
            <input
              type="date"
              className="field-input"
              value={draft.visit}
              onChange={(e) => set("visit", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="field-label">Diagnosis</label>
          <input
            className="field-input"
            placeholder="e.g. Hypertension, stage 1"
            value={draft.diagnosis}
            onChange={(e) => set("diagnosis", e.target.value)}
          />
        </div>

        <div>
          <label className="field-label">Special note</label>
          <textarea
            rows={3}
            className="field-input"
            placeholder="Allergies, precautions, anything to flag."
            value={draft.note}
            onChange={(e) => set("note", e.target.value)}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        {isEditing && (
          <button
            onClick={onCancel}
            className="h-9 rounded-[10px] border border-sage-200 px-4 text-[13px] text-ink/70 transition-colors hover:bg-sage-100"
          >
            Cancel
          </button>
        )}
        <button
          onClick={onSave}
          disabled={saving || !draft.name.trim()}
          className="h-9 rounded-[10px] bg-clinic-500 px-4 text-[13px] font-medium text-white transition-colors hover:bg-clinic-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : isEditing ? "Save changes" : "Save patient"}
        </button>
      </div>
    </div>
  );
}
