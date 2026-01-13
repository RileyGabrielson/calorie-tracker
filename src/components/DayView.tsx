import React, { useState, useCallback, useEffect } from 'react';
import { MealType, FoodItem, DayData, CalorieGoals, DayOfWeek } from '../types';
import { MealList } from './MealList';
import { getDayData, saveFoodItem, deleteFoodItem } from '../services/database';
import './DayView.css';

interface DayViewProps {
  goals: CalorieGoals;
}

export const DayView: React.FC<DayViewProps> = ({ goals }) => {
  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const generateId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [dayData, setDayData] = useState<DayData>({
    date: selectedDate,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    },
  });

  const [isLoading, setIsLoading] = useState(true);

  const changeDate = useCallback((days: number) => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    const newYear = date.getFullYear();
    const newMonth = String(date.getMonth() + 1).padStart(2, '0');
    const newDay = String(date.getDate()).padStart(2, '0');
    const newDateString = `${newYear}-${newMonth}-${newDay}`;
    setSelectedDate(newDateString);
  }, [selectedDate]);

  useEffect(() => {
    const loadDayData = async () => {
      setIsLoading(true);
      try {
        const data = await getDayData(selectedDate);
        setDayData({ ...data, date: selectedDate });
      } catch (error) {
        console.error('Error loading day data:', error);
        setDayData({
          date: selectedDate,
          meals: {
            breakfast: [],
            lunch: [],
            dinner: [],
            snacks: [],
          },
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadDayData();
  }, [selectedDate]);

  const handleAddItem = useCallback(async (mealType: MealType) => {
    const newItem: FoodItem = {
      id: generateId(),
      name: '',
      calories: 0,
    };

    try {
      await saveFoodItem(selectedDate, mealType, newItem);
      setDayData((prev) => ({
        ...prev,
        meals: {
          ...prev.meals,
          [mealType]: [...prev.meals[mealType], newItem],
        },
      }));
    } catch (error) {
      console.error('Error adding item:', error);
    }
  }, [selectedDate]);

  const handleUpdateItem = useCallback(
    async (mealType: MealType, id: string, updates: Partial<FoodItem>) => {
      setDayData((prev) => {
        const updatedItem = prev.meals[mealType].find((item) => item.id === id);
        if (!updatedItem) return prev;

        const newItem = { ...updatedItem, ...updates };
        
        saveFoodItem(selectedDate, mealType, newItem).catch((error) => {
          console.error('Error updating item:', error);
        });

        return {
          ...prev,
          meals: {
            ...prev.meals,
            [mealType]: prev.meals[mealType].map((item) =>
              item.id === id ? newItem : item
            ),
          },
        };
      });
    },
    [selectedDate]
  );

  const handleDeleteItem = useCallback(async (mealType: MealType, id: string) => {
    try {
      await deleteFoodItem(id);
      setDayData((prev) => ({
        ...prev,
        meals: {
          ...prev.meals,
          [mealType]: prev.meals[mealType].filter((item) => item.id !== id),
        },
      }));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  }, []);

  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getDayOfWeek = (dateString: string): DayOfWeek => {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const dayIndex = date.getDay();
    const dayMap: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return dayMap[dayIndex];
  };

  const totalCalories =
    dayData.meals.breakfast.reduce((sum, item) => sum + item.calories, 0) +
    dayData.meals.lunch.reduce((sum, item) => sum + item.calories, 0) +
    dayData.meals.dinner.reduce((sum, item) => sum + item.calories, 0) +
    dayData.meals.snacks.reduce((sum, item) => sum + item.calories, 0);

  const dayOfWeek = getDayOfWeek(selectedDate);
  const dailyGoal = goals[dayOfWeek] || 0;
  const remainingCalories = dailyGoal - totalCalories;
  const hasRemainingCalories = remainingCalories > 0;
  
  const today = getTodayDateString();
  const isTodayOrFuture = selectedDate >= today;
  const canGoNext = !isTodayOrFuture;

  return (
    <div className="day-view-container">
      <div className="day-view-content">
        <div className="day-view-header">
          <div className="day-view-date-row">
            <button
              className="day-view-chevron-button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                changeDate(-1);
              }}
              type="button"
              aria-label="Previous day"
            >
              <span className="day-view-chevron">‹</span>
            </button>
            <div className="day-view-date-text">{formatDate(selectedDate)}</div>
            <button
              className={`day-view-chevron-button ${!canGoNext ? 'day-view-chevron-button-disabled' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (canGoNext) {
                  changeDate(1);
                }
              }}
              disabled={!canGoNext}
              type="button"
              aria-label="Next day"
            >
              <span className={`day-view-chevron ${!canGoNext ? 'day-view-chevron-disabled' : ''}`}>›</span>
            </button>
          </div>
          {dailyGoal > 0 && (
            <div className="day-view-remaining-container">
              <div className="day-view-remaining-label">Remaining Calories</div>
              <div className={`day-view-remaining-value ${hasRemainingCalories ? 'day-view-remaining-positive' : 'day-view-remaining-negative'}`}>
                {remainingCalories}
              </div>
            </div>
          )}
        </div>

        <MealList
          mealType="breakfast"
          items={dayData.meals.breakfast}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />

        <MealList
          mealType="lunch"
          items={dayData.meals.lunch}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />

        <MealList
          mealType="dinner"
          items={dayData.meals.dinner}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />

        <MealList
          mealType="snacks"
          items={dayData.meals.snacks}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
        />
      </div>
    </div>
  );
};
