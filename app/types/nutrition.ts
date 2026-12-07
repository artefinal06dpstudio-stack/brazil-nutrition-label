export type NutritionData = {
  servingSize: number;
  servingsPerContainer: number;
  calories: number;
  totalFat: number;
  saturatedFat: number;
  transFat: number;
  cholesterol: number;
  sodium: number;
  totalCarbohydrates: number;
  dietaryFiber: number;
  sugars: number;
  /**
   * Açúcares adicionados (g por porção).
   * Campo opcional: só o formato brasileiro (RDC 429/2020 e IN 75/2020)
   * o exige. Os demais formatos o ignoram quando ausente (tratado como 0).
   */
  addedSugars?: number;
  protein: number;
  vitaminD: number;
  calcium: number;
  iron: number;
  potassium: number;
};

export type LabelFormat = 'US' | 'EU' | 'INDIAN' | 'CANADA' | 'AUSTRALIA' | 'BRAZIL';