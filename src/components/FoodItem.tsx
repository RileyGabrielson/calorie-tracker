import React, { useState, useEffect, useRef } from 'react';
import { FoodItem as FoodItemType } from '../types';
import './FoodItem.css';

interface FoodItemProps {
  item: FoodItemType;
  onUpdate: (id: string, updates: Partial<FoodItemType>) => void;
  onDelete: (id: string) => void;
}

export const FoodItem: React.FC<FoodItemProps> = ({ item, onUpdate, onDelete }) => {
  const [name, setName] = useState(item.name);
  const [calories, setCalories] = useState(item.calories.toString());
  const caloriesInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(item.name);
    setCalories(item.calories.toString());
  }, [item.name, item.calories]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setName(text);
    onUpdate(item.id, { name: text });
  };

  const handleCaloriesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    // Only allow numbers
    const numericValue = text.replace(/[^0-9]/g, '');
    setCalories(numericValue);
    const caloriesNum = numericValue === '' ? 0 : parseInt(numericValue, 10);
    onUpdate(item.id, { calories: caloriesNum });
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      caloriesInputRef.current?.focus();
      caloriesInputRef.current?.select();
    }
  };

  return (
    <div className="food-item-container">
      <input
        className="food-item-name-input"
        type="text"
        value={name}
        onChange={handleNameChange}
        onFocus={handleFocus}
        onKeyDown={handleNameKeyDown}
        placeholder="Food name"
      />
      <div className="food-item-calories-container">
        <input
          ref={caloriesInputRef}
          className="food-item-calories-input"
          type="text"
          inputMode="numeric"
          value={calories}
          onChange={handleCaloriesChange}
          onFocus={handleFocus}
          placeholder="0"
        />
        <span className="food-item-calories-label">cal</span>
      </div>
      <button
        className="food-item-delete-button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete(item.id);
        }}
        type="button"
        aria-label="Delete item"
      >
        <span className="food-item-delete-button-text">×</span>
      </button>
    </div>
  );
};
