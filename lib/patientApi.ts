import { Patient, PatientDraft } from "./types";

// Swap this out for real fetch() calls against your REST API.
// Every method returns a Promise so the UI layer never has to change
// when you wire this up to a real backend.

let seed: Patient[] = [
  {
    id: "1",
    name: "Kamal Perera",
    age: 34,
    address: "12 Galle Road, Colombo 3",
    idNo: "902345678V",
    phone: "0771234567",
    visit: "2026-06-12",
    diagnosis: "Hypertension, stage 1",
    note: "Allergic to penicillin.",
  },
  {
    id: "2",
    name: "Nadeesha Silva",
    age: 26,
    address: "45 Kandy Road, Kadawatha",
    idNo: "200145612345",
    phone: "0759876543",
    visit: "2026-05-30",
    diagnosis: "Seasonal allergic rhinitis",
    note: "",
  },
  {
    id: "3",
    name: "Ruwan Fernando",
    age: 41,
    address: "8 Negombo Road, Wattala",
    idNo: "851234567V",
    phone: "0712223333",
    visit: "2026-07-02",
    diagnosis: "Type 2 diabetes, follow-up",
    note: "Reschedule if fasting glucose not done.",
  },
];

const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms));

export const patientApi = {
  async list(): Promise<Patient[]> {
    await delay();
    return [...seed];
  },

  async search(query: string): Promise<Patient[]> {
    await delay(150);
    const q = query.trim().toLowerCase();
    if (!q) return [...seed];
    return seed.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.idNo.toLowerCase().includes(q)
    );
  },

  async create(draft: PatientDraft): Promise<Patient> {
    await delay();
    const patient: Patient = { id: crypto.randomUUID(), ...draft };
    seed = [patient, ...seed];
    return patient;
  },

  async update(id: string, draft: PatientDraft): Promise<Patient> {
    await delay();
    seed = seed.map((p) => (p.id === id ? { id, ...draft } : p));
    return { id, ...draft };
  },

  async remove(id: string): Promise<void> {
    await delay();
    seed = seed.filter((p) => p.id !== id);
  },
};
