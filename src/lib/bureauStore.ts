import { EntityType } from "@/components/onboarding/steps/EntityTypeSelection";
import { EntityDetailsData } from "@/components/onboarding/steps/EntityDetailsForm";
import { Director } from "@/components/onboarding/steps/DirectorsForm";
import { Permission } from "@/components/onboarding/steps/RoleAssignment";

export interface OnboardedBureau {
  id: string;
  entityType: EntityType;
  entityDetails: EntityDetailsData;
  directors: Director[];
  permissions: Permission[];
  transactionLimits: {
    dailyLimit: string;
    singleTransactionLimit: string;
    monthlyVolume: string;
  };
  apiKey: string;
  status: "active" | "pending" | "suspended";
  onboardedAt: string;
  licenseCategory: "A" | "B";
}

const STORAGE_KEY = "cbl_fx_bureaus";

export function getBureaus(): OnboardedBureau[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveBureau(bureau: OnboardedBureau): void {
  const bureaus = getBureaus();
  bureaus.push(bureau);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bureaus));
}

export function updateBureau(id: string, updates: Partial<OnboardedBureau>): void {
  const bureaus = getBureaus();
  const index = bureaus.findIndex((b) => b.id === id);
  if (index !== -1) {
    bureaus[index] = { ...bureaus[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bureaus));
  }
}

export function deleteBureau(id: string): void {
  const bureaus = getBureaus().filter((b) => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bureaus));
}

export function getBureauById(id: string): OnboardedBureau | undefined {
  return getBureaus().find((b) => b.id === id);
}
