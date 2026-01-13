import React from 'react';
import { MealType, FoodItem } from '../types';
import { FoodItem as FoodItemComponent } from './FoodItem';
import './MealList.css';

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
    <div className="meal-list-container">
      <div className="meal-list-header">
        <div>
          <div className="meal-list-title">{mealLabels[mealType]}</div>
          <div className="meal-list-calories-total">{totalCalories} cal</div>
        </div>
        <button
          className="meal-list-add-button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddItem(mealType);
          }}
          type="button"
        >
          <span className="meal-list-add-button-text">+ Add</span>
        </button>
      </div>
      <div className="meal-list-items">
        {items.length === 0 ? (
          <div className="meal-list-empty-container">
            <div className="meal-list-empty-text">No items yet. Tap "+ Add" to get started!</div>
          </div>
        ) : (
          items.map((item) => (
            <FoodItemComponent
              key={item.id}
              item={item}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
};
