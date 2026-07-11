export interface Patient {
  id: string;
  name: string;
  age: number | "";
  address: string;
  idNo: string;
  phone: string;
  visit: string;
  diagnosis: string;
  note: string;
}

export type PatientDraft = Omit<Patient, "id">;
