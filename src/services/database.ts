import initSqlJs, { Database } from 'sql.js';
import { CalorieGoals, DayOfWeek, FoodItem, MealType, DayData } from '../types';

let db: Database | null = null;
const DB_NAME = 'calorieTracker';

const getStoredDatabase = (): Uint8Array | null => {
  try {
    const data = localStorage.getItem(DB_NAME);
    return data ? new Uint8Array(JSON.parse(data)) : null;
  } catch {
    return null;
  }
};

const saveDatabase = (database: Database): void => {
  try {
    const data = database.export();
    localStorage.setItem(DB_NAME, JSON.stringify(Array.from(data)));
  } catch (error) {
    console.error('Error saving database:', error);
  }
};

export const initDatabase = async (): Promise<void> => {
  try {
    const SQL = await initSqlJs({
      locateFile: (file: string) => {
        // Load WASM file from public folder
        return `/${file}`;
      },
    });

    const storedData = getStoredDatabase();
    db = storedData ? new SQL.Database(storedData) : new SQL.Database();

    // Create goals table
    db.run(`
      CREATE TABLE IF NOT EXISTS goals (
        day_of_week TEXT PRIMARY KEY,
        calories INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Create food_items table
    db.run(`
      CREATE TABLE IF NOT EXISTS food_items (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        meal_type TEXT NOT NULL,
        name TEXT NOT NULL,
        calories INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Create index on date for faster queries
    db.run(`
      CREATE INDEX IF NOT EXISTS idx_food_items_date ON food_items(date);
    `);

    saveDatabase(db);
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getDatabase = (): Database => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};

const saveAfterOperation = (): void => {
  if (db) {
    saveDatabase(db);
  }
};

// Goals operations
export const getGoals = async (): Promise<CalorieGoals> => {
  const database = getDatabase();
  const result = database.exec('SELECT day_of_week, calories FROM goals');

  const goals: CalorieGoals = {
    monday: 0,
    tuesday: 0,
    wednesday: 0,
    thursday: 0,
    friday: 0,
    saturday: 0,
    sunday: 0,
  };

  if (result.length > 0) {
    const rows = result[0].values;
    rows.forEach((row) => {
      const day = row[0] as string;
      const calories = row[1] as number;
      if (day in goals) {
        goals[day as DayOfWeek] = calories;
      }
    });
  }

  return goals;
};

export const saveGoal = async (day: DayOfWeek, calories: number): Promise<void> => {
  const database = getDatabase();
  database.run('INSERT OR REPLACE INTO goals (day_of_week, calories) VALUES (?, ?)', [day, calories]);
  saveAfterOperation();
};

export const saveGoals = async (goals: CalorieGoals): Promise<void> => {
  const database = getDatabase();
  database.run('BEGIN TRANSACTION');
  try {
    for (const [day, calories] of Object.entries(goals)) {
      database.run('INSERT OR REPLACE INTO goals (day_of_week, calories) VALUES (?, ?)', [day, calories]);
    }
    database.run('COMMIT');
    saveAfterOperation();
  } catch (error) {
    database.run('ROLLBACK');
    throw error;
  }
};

// Food items operations
export const getDayData = async (date: string): Promise<DayData> => {
  const database = getDatabase();
  const result = database.exec(
    'SELECT id, meal_type, name, calories FROM food_items WHERE date = ? ORDER BY meal_type, id',
    [date]
  );

  const dayData: DayData = {
    date,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    },
  };

  if (result.length > 0) {
    const rows = result[0].values;
    rows.forEach((row) => {
      const mealType = row[1] as MealType;
      if (mealType in dayData.meals) {
        dayData.meals[mealType].push({
          id: row[0] as string,
          name: row[2] as string,
          calories: row[3] as number,
        });
      }
    });
  }

  return dayData;
};

export const saveFoodItem = async (
  date: string,
  mealType: MealType,
  item: FoodItem
): Promise<void> => {
  const database = getDatabase();
  database.run(
    'INSERT OR REPLACE INTO food_items (id, date, meal_type, name, calories) VALUES (?, ?, ?, ?, ?)',
    [item.id, date, mealType, item.name, item.calories]
  );
  saveAfterOperation();
};

export const deleteFoodItem = async (id: string): Promise<void> => {
  const database = getDatabase();
  database.run('DELETE FROM food_items WHERE id = ?', [id]);
  saveAfterOperation();
};

export const deleteAllFoodItemsForDate = async (date: string): Promise<void> => {
  const database = getDatabase();
  database.run('DELETE FROM food_items WHERE date = ?', [date]);
  saveAfterOperation();
};
