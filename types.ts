export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
}

export interface Meal {
  type: MealType;
  items: FoodItem[];
}

export interface DayData {
  date: string;
  meals: {
    breakfast: FoodItem[];
    lunch: FoodItem[];
    dinner: FoodItem[];
    snacks: FoodItem[];
  };
}

export interface CalorieGoals {
  monday: number;
  tuesday: number;
  wednesday: number;
  thursday: number;
  friday: number;
  saturday: number;
  sunday: number;
}
