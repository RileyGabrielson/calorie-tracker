import React, { useState, useCallback, useEffect } from 'react';
import { DayOfWeek, CalorieGoals } from '../types';
import { getGoals, saveGoal } from '../services/database';
import './GoalsView.css';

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  const handleGoalChange = useCallback(
    async (day: DayOfWeek, e: React.ChangeEvent<HTMLInputElement>) => {
      const text = e.target.value;
      const numericValue = text.replace(/[^0-9]/g, '');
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

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div className="goals-view-container">
      <div className="goals-view-content">
        <div className="goals-view-header">
          <div className="goals-view-title">Calorie Goals</div>
          <div className="goals-view-subtitle">Set daily calorie targets</div>
        </div>

        {Object.entries(dayLabels).map(([day, label]) => (
          <div key={day} className="goals-view-goal-row">
            <div className="goals-view-day-label">{label}</div>
            <div className="goals-view-input-container">
              <input
                className="goals-view-input"
                type="text"
                inputMode="numeric"
                value={goals[day as DayOfWeek] === 0 ? '' : goals[day as DayOfWeek].toString()}
                onChange={(e) => handleGoalChange(day as DayOfWeek, e)}
                onFocus={handleFocus}
                placeholder="0"
              />
              <span className="goals-view-calories-label">cal</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
