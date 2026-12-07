/**
 * USDA FoodData Central Client
 *
 * All calls go through /api/usda — API key stays server-side.
 * Interface unchanged — all existing callers work without modification.
 */

import { UsdaIngredient } from '../types/recipe';
import { NutritionData } from '../types/nutrition';

// ─────────────────────────────────────────────
// Search
// ─────────────────────────────────────────────

export async function searchIngredients(query: string): Promise<UsdaIngredient[]> {
  try {
    const res = await fetch(`/api/usda?action=search&query=${encodeURIComponent(query)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.foods ?? [];
  } catch (error) {
    console.error('USDA search error:', error);
    return [];
  }
}

// ─────────────────────────────────────────────
// Details
// ─────────────────────────────────────────────

export async function getIngredientDetails(fdcId: number): Promise<any> {
  try {
    const res = await fetch(`/api/usda?action=details&fdcId=${fdcId}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('USDA details error:', error);
    return null;
  }
}

// ─────────────────────────────────────────────
// Nutrition Extraction (unchanged)
// ─────────────────────────────────────────────

const NUTRIENT_IDS = {
  calories:           '208',
  totalFat:           '204',
  saturatedFat:       '606',
  transFat:           '605',
  cholesterol:        '601',
  sodium:             '307',
  totalCarbohydrates: '205',
  dietaryFiber:       '291',
  sugars:             '269',
  protein:            '203',
  vitaminD:           '328',
  calcium:            '301',
  iron:               '303',
  potassium:          '306',
} as const;

export function extractNutritionData(ingredient: any): Partial<NutritionData> {
  const findNutrient = (nutrientNumber: string) => {
    if (!ingredient.foodNutrients) return 0;
    const nutrient = ingredient.foodNutrients.find(
      (n: any) => n.nutrient?.number === nutrientNumber || n.number === nutrientNumber
    );
    return nutrient ? (nutrient.amount || nutrient.value || 0) : 0;
  };

  return Object.fromEntries(
    Object.entries(NUTRIENT_IDS).map(([key, id]) => [key, findNutrient(id)])
  ) as Partial<NutritionData>;
}

// ─────────────────────────────────────────────
// Unit Conversion (unchanged)
// ─────────────────────────────────────────────

export function convertToGrams(value: number, fromUnit: string): number {
  const conversions: Record<string, number> = {
    g: 1, mg: 0.001, kg: 1000, oz: 28.3495, lb: 453.592,
    ml: 1, l: 1000, cup: 236.588, tbsp: 14.7868, tsp: 4.92892,
  };
  return value * (conversions[fromUnit] || 1);
}

export function calculateIngredientNutrition(
  basePer100g: Partial<NutritionData>,
  quantity: number,
  unit: string
): Partial<NutritionData> {
  const grams = convertToGrams(quantity, unit);
  const multiplier = grams / 100;
  return Object.fromEntries(
    Object.entries(basePer100g).map(([key, value]) => [
      key,
      typeof value === 'number' ? Math.round(value * multiplier * 100) / 100 : value,
    ])
  ) as Partial<NutritionData>;
}