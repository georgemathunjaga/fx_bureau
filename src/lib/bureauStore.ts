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

const DEFAULT_BUREAUS: OnboardedBureau[] = [
  {
    id: "BUR-001",
    entityType: "fx_bureau",
    entityDetails: {
      businessName: "Metro FX Bureau",
      registrationNumber: "LBR-2024-0001",
      licenseNumber: "CBL/FX/0001",
      licenseExpiryDate: "2026-12-31",
      businessAddress: "Broad Street, Monrovia",
      county: "Montserrado",
      gpsCoordinates: "6.3156, -10.8074",
      primaryContact: "James K. Williams",
      contactEmail: "metrofx@example.com",
      contactPhone: "+231 770 000 001",
      bankName: "Ecobank Liberia",
      bankAccountNumber: "001234567890",
      bankAccountName: "Metro FX Bureau",
      bankBranch: "Monrovia Main Branch",
      swiftCode: "ECOCLRLM",
    },
    directors: [
      {
        id: "DIR-001",
        fullName: "James K. Williams",
        nationalId: "LIB-2024-001234",
        idType: "national_id",
        position: "Managing Director",
        nationality: "Liberian",
        dateOfBirth: "1980-05-12",
      },
    ],
    permissions: [],
    transactionLimits: {
      dailyLimit: "50000",
      singleTransactionLimit: "10000",
      monthlyVolume: "500000",
    },
    apiKey: "API-METRO-001",
    status: "active",
    onboardedAt: new Date().toISOString(),
    licenseCategory: "A",
  },
  {
    id: "BUR-002",
    entityType: "fx_bureau",
    entityDetails: {
      businessName: "Global Exchange",
      registrationNumber: "LBR-2024-0002",
      licenseNumber: "CBL/FX/0002",
      licenseExpiryDate: "2026-12-31",
      businessAddress: "Buchanan High Street",
      county: "Grand Bassa",
      gpsCoordinates: "5.8800, -10.0467",
      primaryContact: "Mary T. Johnson",
      contactEmail: "globalexchange@example.com",
      contactPhone: "+231 770 000 002",
      bankName: "Liberia Bank for Development and Investment (LBDI)",
      bankAccountNumber: "001234567891",
      bankAccountName: "Global Exchange",
      bankBranch: "Buchanan Branch",
      swiftCode: "LBDILRLM",
    },
    directors: [
      {
        id: "DIR-002",
        fullName: "Mary T. Johnson",
        nationalId: "LIB-2024-005678",
        idType: "national_id",
        position: "Operations Director",
        nationality: "Liberian",
        dateOfBirth: "1983-09-21",
      },
    ],
    permissions: [],
    transactionLimits: {
      dailyLimit: "40000",
      singleTransactionLimit: "8000",
      monthlyVolume: "350000",
    },
    apiKey: "API-GLOBAL-002",
    status: "active",
    onboardedAt: new Date().toISOString(),
    licenseCategory: "A",
  },
  {
    id: "BUR-003",
    entityType: "fx_bureau",
    entityDetails: {
      businessName: "Fast Money FX",
      registrationNumber: "LBR-2024-0003",
      licenseNumber: "CBL/FX/0003",
      licenseExpiryDate: "2026-12-31",
      businessAddress: "Gbarnga Central Market",
      county: "Bong",
      gpsCoordinates: "6.9950, -9.4722",
      primaryContact: "Robert A. Brown",
      contactEmail: "fastmoney@example.com",
      contactPhone: "+231 770 000 003",
      bankName: "Ecobank Liberia",
      bankAccountNumber: "001234567892",
      bankAccountName: "Fast Money FX",
      bankBranch: "Gbarnga Branch",
      swiftCode: "ECOCLRLM",
    },
    directors: [
      {
        id: "DIR-003",
        fullName: "Robert A. Brown",
        nationalId: "LIB-2024-009012",
        idType: "national_id",
        position: "Compliance Officer",
        nationality: "Liberian",
        dateOfBirth: "1985-02-08",
      },
    ],
    permissions: [],
    transactionLimits: {
      dailyLimit: "30000",
      singleTransactionLimit: "7000",
      monthlyVolume: "250000",
    },
    apiKey: "API-FAST-003",
    status: "active",
    onboardedAt: new Date().toISOString(),
    licenseCategory: "B",
  },
];

export function getBureaus(): OnboardedBureau[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BUREAUS));
      return DEFAULT_BUREAUS;
    }

    const parsed = JSON.parse(stored) as OnboardedBureau[];

    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BUREAUS));
      return DEFAULT_BUREAUS;
    }

    return parsed;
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
