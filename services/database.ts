import * as SQLite from 'expo-sqlite';
import { CalorieGoals, DayOfWeek, FoodItem, MealType, DayData } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async (): Promise<void> => {
  try {
    db = await SQLite.openDatabaseAsync('calorieTracker.db');
    
    // Create goals table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS goals (
        day_of_week TEXT PRIMARY KEY,
        calories INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Create food_items table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS food_items (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        meal_type TEXT NOT NULL,
        name TEXT NOT NULL,
        calories INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Create index on date for faster queries
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_food_items_date ON food_items(date);
    `);
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};

// Goals operations
export const getGoals = async (): Promise<CalorieGoals> => {
  const database = getDatabase();
  const result = await database.getAllAsync<{ day_of_week: string; calories: number }>(
    'SELECT day_of_week, calories FROM goals',
    []
  );

  const goals: CalorieGoals = {
    monday: 0,
    tuesday: 0,
    wednesday: 0,
    thursday: 0,
    friday: 0,
    saturday: 0,
    sunday: 0,
  };

  result.forEach((row) => {
    const day = row.day_of_week as DayOfWeek;
    if (day in goals) {
      goals[day] = row.calories;
    }
  });

  return goals;
};

export const saveGoal = async (day: DayOfWeek, calories: number): Promise<void> => {
  const database = getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO goals (day_of_week, calories) VALUES (?, ?)',
    day,
    calories
  );
};

export const saveGoals = async (goals: CalorieGoals): Promise<void> => {
  const database = getDatabase();
  await database.withTransactionAsync(async () => {
    for (const [day, calories] of Object.entries(goals)) {
      await database.runAsync(
        'INSERT OR REPLACE INTO goals (day_of_week, calories) VALUES (?, ?)',
        day,
        calories
      );
    }
  });
};

// Food items operations
export const getDayData = async (date: string): Promise<DayData> => {
  const database = getDatabase();
  const result = await database.getAllAsync<{
    id: string;
    meal_type: string;
    name: string;
    calories: number;
  }>('SELECT id, meal_type, name, calories FROM food_items WHERE date = ? ORDER BY meal_type, id', date);

  const dayData: DayData = {
    date,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    },
  };

  result.forEach((row) => {
    const mealType = row.meal_type as MealType;
    if (mealType in dayData.meals) {
      dayData.meals[mealType].push({
        id: row.id,
        name: row.name,
        calories: row.calories,
      });
    }
  });

  return dayData;
};

export const saveFoodItem = async (
  date: string,
  mealType: MealType,
  item: FoodItem
): Promise<void> => {
  const database = getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO food_items (id, date, meal_type, name, calories) VALUES (?, ?, ?, ?, ?)',
    item.id,
    date,
    mealType,
    item.name,
    item.calories
  );
};

export const deleteFoodItem = async (id: string): Promise<void> => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM food_items WHERE id = ?', id);
};

export const deleteAllFoodItemsForDate = async (date: string): Promise<void> => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM food_items WHERE date = ?', date);
};
