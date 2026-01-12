import React, { useState, useEffect } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FoodItem as FoodItemType } from '../types';

interface FoodItemProps {
  item: FoodItemType;
  onUpdate: (id: string, updates: Partial<FoodItemType>) => void;
  onDelete: (id: string) => void;
}

export const FoodItem: React.FC<FoodItemProps> = ({ item, onUpdate, onDelete }) => {
  const [name, setName] = useState(item.name);
  const [calories, setCalories] = useState(item.calories.toString());

  useEffect(() => {
    setName(item.name);
    setCalories(item.calories.toString());
  }, [item.name, item.calories]);

  const handleNameChange = (text: string) => {
    setName(text);
    onUpdate(item.id, { name: text });
  };

  const handleCaloriesChange = (text: string) => {
    // Only allow numbers
    const numericValue = text.replace(/[^0-9]/g, '');
    setCalories(numericValue);
    const caloriesNum = numericValue === '' ? 0 : parseInt(numericValue, 10);
    onUpdate(item.id, { calories: caloriesNum });
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.nameInput}
        value={name}
        onChangeText={handleNameChange}
        placeholder="Food name"
        placeholderTextColor="#444444"
        selectTextOnFocus={true}
      />
      <View style={styles.caloriesContainer}>
        <TextInput
          style={styles.caloriesInput}
          value={calories}
          onChangeText={handleCaloriesChange}
          placeholder="0"
          placeholderTextColor="#444444"
          keyboardType="numeric"
          selectTextOnFocus={true}
        />
        <Text style={styles.caloriesLabel}>cal</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(item.id)}
      >
        <Text style={styles.deleteButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#0a0a0a',
    borderRadius: 0,
    marginBottom: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  nameInput: {
    flex: 1,
    fontSize: 15,
    color: '#ffffff',
    marginRight: 12,
    fontWeight: '300',
    letterSpacing: 0.3,
  },
  caloriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  caloriesInput: {
    width: 60,
    fontSize: 15,
    color: '#ffffff',
    textAlign: 'right',
    marginRight: 4,
    fontWeight: '300',
  },
  caloriesLabel: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 0,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  deleteButtonText: {
    color: '#888888',
    fontSize: 20,
    fontWeight: '300',
    lineHeight: 20,
  },
});
