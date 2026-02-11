
export type ScanType = 'meal' | 'label' | 'barcode';

export interface IdentifiedItem {
  name: string;
  weight: string;
  calories: string;
  macros: string; // P/C/F string
}

export interface ScanResult {
  title: string;
  summary: string;
  totalWeight: string;
  totalMacros: string; // P/C/F
  healthStatus: 'recommended' | 'warning' | 'neutral';
  allergens: string[];
  micronutrients: {
    label: string;
    value: string;
  }[];
  identifiedItems: IdentifiedItem[];
  healthyImprovements: string[];
  portionGuidance: string;
  nutrients: {
    calories: string;
    protein: string;
    carbs: string;
    fats: string;
  };
}

export type Language = 'en' | 'es' | 'hi' | 'fr' | 'de' | 'te';

export interface User {
  name: string;
  email: string;
  gender?: string;
  age?: string;
  weight?: string;
  height?: string;
  activityLevel?: string;
  healthConditions?: string[];
  goal?: string;
  allergies?: string;
  isSetupComplete?: boolean;
}

export interface TranslationDictionary {
  [key: string]: {
    [lang in Language]: string;
  };
}
