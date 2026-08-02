export interface MealLogFormData {
  type: string;
  foods: {
    name: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    servings: number;
  }[];
  notes: string;
  eatenAt: string;
}
