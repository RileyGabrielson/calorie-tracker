import React, { useState, useEffect } from 'react';
import { DayView } from './components/DayView';
import { GoalsView } from './components/GoalsView';
import { CalorieGoals } from './types';
import { initDatabase, getGoals } from './services/database';
import './App.css';

type ViewType = 'day' | 'goals';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('day');
  const [goals, setGoals] = useState<CalorieGoals>({
    monday: 0,
    tuesday: 0,
    wednesday: 0,
    thursday: 0,
    friday: 0,
    saturday: 0,
    sunday: 0,
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initDatabase();
        const loadedGoals = await getGoals();
        setGoals(loadedGoals);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, []);

  // Reload goals when switching to day view to ensure they're up to date
  useEffect(() => {
    if (currentView === 'day' && isInitialized) {
      const reloadGoals = async () => {
        try {
          const loadedGoals = await getGoals();
          setGoals(loadedGoals);
        } catch (error) {
          console.error('Error reloading goals:', error);
        }
      };
      reloadGoals();
    }
  }, [currentView, isInitialized]);

  const handleGoalsChange = React.useCallback(async (newGoals: CalorieGoals) => {
    setGoals(newGoals);
  }, []);

  if (!isInitialized) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <div className="loading-text">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-content">
        {currentView === 'day' ? <DayView goals={goals} /> : <GoalsView onGoalsChange={handleGoalsChange} />}
      </div>
      <div className="tab-bar">
        <button
          className={`tab ${currentView === 'day' ? 'tab-active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setCurrentView('day');
          }}
          type="button"
        >
          <span className={`tab-text ${currentView === 'day' ? 'tab-text-active' : ''}`}>Today</span>
        </button>
        <button
          className={`tab ${currentView === 'goals' ? 'tab-active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setCurrentView('goals');
          }}
          type="button"
        >
          <span className={`tab-text ${currentView === 'goals' ? 'tab-text-active' : ''}`}>Goals</span>
        </button>
      </div>
    </div>
  );
}
