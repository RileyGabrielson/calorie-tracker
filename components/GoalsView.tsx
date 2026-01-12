import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { DayOfWeek, CalorieGoals } from '../types';
import { getGoals, saveGoal } from '../services/database';

interface GoalsViewProps {
  onGoalsChange?: (goals: CalorieGoals) => void;
}

const dayLabels: Record<DayOfWeek, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export const GoalsView: React.FC<GoalsViewProps> = ({ onGoalsChange }) => {
  const [goals, setGoals] = useState<CalorieGoals>({
    monday: 0,
    tuesday: 0,
    wednesday: 0,
    thursday: 0,
    friday: 0,
    saturday: 0,
    sunday: 0,
  });

  useEffect(() => {
    const loadGoals = async () => {
      try {
        const loadedGoals = await getGoals();
        setGoals(loadedGoals);
        onGoalsChange?.(loadedGoals);
      } catch (error) {
        console.error('Error loading goals:', error);
      }
    };

    loadGoals();
  }, [onGoalsChange]);

  const handleGoalChange = useCallback(
    async (day: DayOfWeek, value: string) => {
      const numericValue = value.replace(/[^0-9]/g, '');
      const calories = numericValue === '' ? 0 : parseInt(numericValue, 10);
      
      try {
        await saveGoal(day, calories);
        const newGoals = {
          ...goals,
          [day]: calories,
        };
        
        setGoals(newGoals);
        onGoalsChange?.(newGoals);
      } catch (error) {
        console.error('Error saving goal:', error);
      }
    },
    [goals, onGoalsChange]
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Calorie Goals</Text>
        <Text style={styles.subtitle}>Set daily calorie targets</Text>
      </View>

      {Object.entries(dayLabels).map(([day, label]) => (
        <View key={day} style={styles.goalRow}>
          <Text style={styles.dayLabel}>{label}</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={goals[day as DayOfWeek] === 0 ? '' : goals[day as DayOfWeek].toString()}
              onChangeText={(text) => handleGoalChange(day as DayOfWeek, text)}
              placeholder="0"
              placeholderTextColor="#444444"
              keyboardType="numeric"
              selectTextOnFocus={true}
            />
            <Text style={styles.caloriesLabel}>cal</Text>
          </View>
        </View>
      ))}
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
    marginBottom: 32,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  title: {
    fontSize: 24,
    fontWeight: '300',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '300',
    color: '#666666',
    letterSpacing: 0.5,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '300',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    width: 100,
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'right',
    marginRight: 8,
    fontWeight: '300',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#1a1a1a',
  },
  caloriesLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '300',
    letterSpacing: 0.5,
  },
});
