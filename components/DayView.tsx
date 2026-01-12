import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MealType, FoodItem, DayData, CalorieGoals, DayOfWeek } from '../types';
import { MealList } from './MealList';
import { getDayData, saveFoodItem, deleteFoodItem } from '../services/database';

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
        // Set empty data if load fails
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
        
        // Save to database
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
    // Parse YYYY-MM-DD as local date to avoid timezone issues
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
    // Parse YYYY-MM-DD as local date to avoid timezone issues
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.dateRow}>
          <TouchableOpacity
            style={styles.chevronButton}
            onPress={() => changeDate(-1)}
            accessibilityLabel="Previous day"
          >
            <Text style={styles.chevron}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
          <TouchableOpacity
            style={[styles.chevronButton, !canGoNext && styles.chevronButtonDisabled]}
            onPress={() => changeDate(1)}
            disabled={!canGoNext}
            accessibilityLabel="Next day"
          >
            <Text style={[styles.chevron, !canGoNext && styles.chevronDisabled]}>›</Text>
          </TouchableOpacity>
        </View>
        {dailyGoal > 0 && (
          <View style={styles.remainingContainer}>
            <Text style={styles.remainingLabel}>Remaining Calories</Text>
            <Text style={[styles.remainingValue, hasRemainingCalories ? styles.remainingPositive : styles.remainingNegative]}>
              {remainingCalories}
            </Text>
          </View>
        )}
      </View>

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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  chevronButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronButtonDisabled: {
    opacity: 0.3,
  },
  chevron: {
    fontSize: 32,
    color: '#d4af37',
    fontWeight: '300',
    lineHeight: 32,
  },
  chevronDisabled: {
    color: '#444444',
  },
  dateText: {
    flex: 1,
    fontSize: 24,
    fontWeight: '300',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  remainingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  remainingLabel: {
    fontSize: 16,
    color: '#888888',
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  remainingValue: {
    fontSize: 24,
    fontWeight: '300',
    letterSpacing: -0.5,
  },
  remainingPositive: {
    color: '#d4af37',
  },
  remainingNegative: {
    color: '#dc3545',
  },
});
