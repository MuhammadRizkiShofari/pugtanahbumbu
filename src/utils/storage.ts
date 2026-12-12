import { PerformanceIndicator } from '../types';

const SELECTED_YEAR_KEY = 'sipug_selected_year';

export const DEFAULT_PERFORMANCE_INDICATORS: PerformanceIndicator[] = [
  {
    id: 'ipg',
    code: 'IPG',
    name: 'Indeks Pembangunan Gender',
    unit: 'Skor (0 - 100)',
    higherIsBetter: true,
    color: '#0ea5e9',
    isBuiltIn: true,
    yearlyData: [
      { year: 2024, actual: 89.50, target: 90.00 },
      { year: 2025, actual: 90.25, target: 91.50 },
      { year: 2026, actual: 91.45, target: 93.00 }
    ]
  },
  {
    id: 'ikg',
    code: 'IKG',
    name: 'Indeks Ketimpangan Gender',
    unit: 'Indeks (Makin rendah makin baik)',
    higherIsBetter: false,
    color: '#6366f1',
    isBuiltIn: true,
    yearlyData: [
      { year: 2024, actual: 0.450, target: 0.430 },
      { year: 2025, actual: 0.435, target: 0.410 },
      { year: 2026, actual: 0.421, target: 0.380 }
    ]
  }
];

export const getStoredSelectedYear = (): number => {
  try {
    const raw = localStorage.getItem(SELECTED_YEAR_KEY);
    if (raw) {
      const parsed = parseInt(raw, 10);
      if (!Number.isNaN(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error reading selected year', e);
  }
  return 2026;
};

export const setStoredSelectedYear = (year: number): void => {
  try {
    localStorage.setItem(SELECTED_YEAR_KEY, year.toString());
  } catch (e) {
    console.error('Error saving selected year', e);
  }
};
