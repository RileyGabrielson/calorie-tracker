import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { MealType, FoodItem } from '../types';
import { FoodItem as FoodItemComponent } from './FoodItem';

interface MealListProps {
  mealType: MealType;
  items: FoodItem[];
  onAddItem: (mealType: MealType) => void;
  onUpdateItem: (mealType: MealType, id: string, updates: Partial<FoodItem>) => void;
  onDeleteItem: (mealType: MealType, id: string) => void;
}

const mealLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export const MealList: React.FC<MealListProps> = ({
  mealType,
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);

  const handleUpdate = (id: string, updates: Partial<FoodItem>) => {
    onUpdateItem(mealType, id, updates);
  };

  const handleDelete = (id: string) => {
    onDeleteItem(mealType, id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{mealLabels[mealType]}</Text>
          <Text style={styles.caloriesTotal}>{totalCalories} cal</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => onAddItem(mealType)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FoodItemComponent
            item={item}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No items yet. Tap "+ Add" to get started!</Text>
          </View>
        }
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '300',
    color: '#ffffff',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  caloriesTotal: {
    fontSize: 13,
    color: '#d4af37',
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  addButton: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#d4af37',
  },
  addButtonText: {
    color: '#d4af37',
    fontSize: 14,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#444444',
    fontSize: 13,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
});
