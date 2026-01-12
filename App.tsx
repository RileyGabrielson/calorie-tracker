import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DayView } from './components/DayView';
import { GoalsView } from './components/GoalsView';
import { CalorieGoals } from './types';
import { initDatabase, getGoals } from './services/database';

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

  const handleGoalsChange = async (newGoals: CalorieGoals) => {
    setGoals(newGoals);
  };

  if (!isInitialized) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
          <StatusBar style="light" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.content}>
          {currentView === 'day' ? <DayView goals={goals} /> : <GoalsView onGoalsChange={handleGoalsChange} />}
        </View>
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, currentView === 'day' && styles.tabActive]}
            onPress={() => setCurrentView('day')}
          >
            <Text style={[styles.tabText, currentView === 'day' && styles.tabTextActive]}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, currentView === 'goals' && styles.tabActive]}
            onPress={() => setCurrentView('goals')}
          >
            <Text style={[styles.tabText, currentView === 'goals' && styles.tabTextActive]}>Goals</Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    backgroundColor: '#000000',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#d4af37',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '300',
    color: '#666666',
    letterSpacing: 0.5,
  },
  tabTextActive: {
    color: '#d4af37',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '300',
    color: '#888888',
    letterSpacing: 0.5,
  },
});
