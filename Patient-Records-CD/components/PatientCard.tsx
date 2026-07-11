"use client";

import { IconEdit, IconClock, IconMapPin, IconPhone, IconNote } from "@tabler/icons-react";
import { Patient } from "@/lib/types";

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

function formatDate(iso: string) {
  if (!iso) return "No visit on file";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const avatarPalette = [
  { bg: "#E6F1EC", fg: "#0B5744" },
  { bg: "#FBEEE9", fg: "#B85A30" },
  { bg: "#EEF1EC", fg: "#3F4A3D" },
];

interface PatientCardProps {
  patient: Patient;
  index: number;
  isEditing: boolean;
  onEdit: (patient: Patient) => void;
}

export default function PatientCard({
  patient,
  index,
  isEditing,
  onEdit,
}: PatientCardProps) {
  const palette = avatarPalette[index % avatarPalette.length];

  return (
    <div
      className={`rounded-card border p-4 transition-colors ${
        isEditing
          ? "border-clinic-500 bg-clinic-50/60"
          : "border-sage-200 bg-panel"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-medium"
          style={{ background: palette.bg, color: palette.fg }}
        >
          {initials(patient.name)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-medium text-ink">
            {patient.name}
          </p>
          <p className="mt-1 font-mono text-[12px] text-ink/100">
            {patient.idNo || "No ID on file"} &middot; Age {patient.age || "—"}
          </p>

          <div className="mt-2 flex flex-col gap-1 text-[12px] text-ink/60">
            <span className="flex items-center gap-1.5">
              <IconPhone size={13} className="shrink-0" />
              {patient.phone || "No phone on file"}
            </span>
            <span className="flex items-center gap-1.5">
              <IconMapPin size={13} className="shrink-0" />
              <span className="truncate">{patient.address || "No address on file"}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <IconClock size={13} className="shrink-0" />
              {formatDate(patient.visit)}
            </span>
          </div>

          {patient.diagnosis && (
            <span className="mt-2 inline-block rounded-[6px] bg-clinic-100 px-2 py-0.5 text-[12px] text-clinic-50">
              {patient.diagnosis}
            </span>
          )}

          {patient.note && (
            <p className="mt-2 flex items-start gap-1.5 border-t border-sage-200 pt-2 text-[12px] text-flag-600">
              <IconNote size={13} className="mt-0.5 shrink-0" />
              {patient.note}
            </p>
          )}
        </div>

        <button
          onClick={() => onEdit(patient)}
          aria-label={`Edit ${patient.name}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-ink/50 transition-colors hover:bg-sage-100 hover:text-ink"
        >
          <IconEdit size={16} />
        </button>
      </div>
    </div>
  );
}
