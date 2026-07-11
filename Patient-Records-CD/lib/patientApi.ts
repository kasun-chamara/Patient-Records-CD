import { Patient, PatientDraft } from "./types";

export interface PaginatedPatients {
  patients: Patient[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const patientApi = {
  async list(page = 1, limit = 10): Promise<PaginatedPatients> {
    const res = await fetch(`/api/patients?page=${page}&limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch patients");
    return res.json();
  },

  async search(query: string, page = 1, limit = 10): Promise<PaginatedPatients> {
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("page", String(page));
    params.set("limit", String(limit));
    const res = await fetch(`/api/patients?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to search patients");
    return res.json();
  },

  async create(draft: PatientDraft): Promise<Patient> {
    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) throw new Error("Failed to create patient");
    const data = await res.json() as { patient: Patient };
    return data.patient;
  },

  async update(id: string, draft: PatientDraft): Promise<Patient> {
    const res = await fetch(`/api/patients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (!res.ok) throw new Error("Failed to update patient");
    return { id, ...draft };
  },

  async remove(id: string): Promise<void> {
    const res = await fetch(`/api/patients/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete patient");
  },
};
