import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PomodoroSession {
  id: string;
  type: 'work' | 'break';
  duration: number; // in minutes
  completedAt: Date;
  date: string; // YYYY-MM-DD format
}

export interface DailyStats {
  date: string;
  pomodoros: number;
  workTime: number; // in minutes
  breakTime: number; // in minutes
}

export interface MonthlyStats {
  month: string; // YYYY-MM format
  totalPomodoros: number;
  totalWorkTime: number;
  totalBreakTime: number;
  averageSessionLength: number;
  productivityRate: number;
}

const STORAGE_KEYS = {
  SESSIONS: 'pomodoro_sessions',
  DAILY_STATS: 'daily_stats',
  MONTHLY_STATS: 'monthly_stats',
};

// Save a completed Pomodoro session
export const savePomodoroSession = async (session: Omit<PomodoroSession, 'id' | 'completedAt' | 'date'>) => {
  try {
    const newSession: PomodoroSession = {
      ...session,
      id: Date.now().toString(),
      completedAt: new Date(),
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    };

    // Get existing sessions
    const existingSessions = await getPomodoroSessions();
    const updatedSessions = [...existingSessions, newSession];

    // Save sessions
    await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedSessions));

    // Update daily and monthly stats
    await updateDailyStats(newSession);
    await updateMonthlyStats(newSession);

    return newSession;
  } catch (error) {
    console.error('Error saving Pomodoro session:', error);
    throw error;
  }
};

// Get all Pomodoro sessions
export const getPomodoroSessions = async (): Promise<PomodoroSession[]> => {
  try {
    const sessions = await AsyncStorage.getItem(STORAGE_KEYS.SESSIONS);
    return sessions ? JSON.parse(sessions) : [];
  } catch (error) {
    console.error('Error getting Pomodoro sessions:', error);
    return [];
  }
};

// Get daily stats
export const getDailyStats = async (): Promise<DailyStats[]> => {
  try {
    const stats = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STATS);
    return stats ? JSON.parse(stats) : [];
  } catch (error) {
    console.error('Error getting daily stats:', error);
    return [];
  }
};

// Get monthly stats
export const getMonthlyStats = async (): Promise<MonthlyStats[]> => {
  try {
    const stats = await AsyncStorage.getItem(STORAGE_KEYS.MONTHLY_STATS);
    return stats ? JSON.parse(stats) : [];
  } catch (error) {
    console.error('Error getting monthly stats:', error);
    return [];
  }
};

// Update daily stats
const updateDailyStats = async (session: PomodoroSession) => {
  try {
    const dailyStats = await getDailyStats();
    const today = session.date;
    
    let todayStats = dailyStats.find(stat => stat.date === today);
    if (!todayStats) {
      todayStats = {
        date: today,
        pomodoros: 0,
        workTime: 0,
        breakTime: 0,
      };
      dailyStats.push(todayStats);
    }

    if (session.type === 'work') {
      todayStats.pomodoros += 1;
      todayStats.workTime += session.duration;
    } else {
      todayStats.breakTime += session.duration;
    }

    await AsyncStorage.setItem(STORAGE_KEYS.DAILY_STATS, JSON.stringify(dailyStats));
  } catch (error) {
    console.error('Error updating daily stats:', error);
  }
};

// Update monthly stats
const updateMonthlyStats = async (session: PomodoroSession) => {
  try {
    const monthlyStats = await getMonthlyStats();
    const month = session.date.substring(0, 7); // YYYY-MM
    
    let monthStats = monthlyStats.find(stat => stat.month === month);
    if (!monthStats) {
      monthStats = {
        month,
        totalPomodoros: 0,
        totalWorkTime: 0,
        totalBreakTime: 0,
        averageSessionLength: 0,
        productivityRate: 0,
      };
      monthlyStats.push(monthStats);
    }

    if (session.type === 'work') {
      monthStats.totalPomodoros += 1;
      monthStats.totalWorkTime += session.duration;
    } else {
      monthStats.totalBreakTime += session.duration;
    }

    // Calculate average session length
    const totalSessions = monthStats.totalPomodoros;
    if (totalSessions > 0) {
      monthStats.averageSessionLength = Math.round(monthStats.totalWorkTime / totalSessions);
    }

    // Calculate productivity rate (work time / total time)
    const totalTime = monthStats.totalWorkTime + monthStats.totalBreakTime;
    if (totalTime > 0) {
      monthStats.productivityRate = Math.round((monthStats.totalWorkTime / totalTime) * 100);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.MONTHLY_STATS, JSON.stringify(monthlyStats));
  } catch (error) {
    console.error('Error updating monthly stats:', error);
  }
};

// Get current week stats (last 7 days)
export const getCurrentWeekStats = async () => {
  try {
    const last7Days = await getLast7DaysStats();
    
    const totalPomodoros = last7Days.reduce((sum, day) => sum + day.pomodoros, 0);
    const totalWorkTime = last7Days.reduce((sum, day) => sum + day.workTime, 0);
    const totalBreakTime = last7Days.reduce((sum, day) => sum + day.breakTime, 0);
    
    const averageSessionLength = totalPomodoros > 0 ? Math.round(totalWorkTime / totalPomodoros) : 0;
    const productivityRate = (totalWorkTime + totalBreakTime) > 0 
      ? Math.round((totalWorkTime / (totalWorkTime + totalBreakTime)) * 100) 
      : 0;

    return {
      totalPomodoros,
      totalWorkTime,
      totalBreakTime,
      averageSessionLength,
      productivityRate,
      dailyStats: last7Days,
    };
  } catch (error) {
    console.error('Error getting current week stats:', error);
    return {
      totalPomodoros: 0,
      totalWorkTime: 0,
      totalBreakTime: 0,
      averageSessionLength: 0,
      productivityRate: 0,
      dailyStats: [],
    };
  }
};

// Get last 7 days stats for chart
export const getLast7DaysStats = async (): Promise<DailyStats[]> => {
  try {
    const dailyStats = await getDailyStats();
    const last7Days: DailyStats[] = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      const dayStats = dailyStats.find(stat => stat.date === dateString);
      last7Days.push(dayStats || {
        date: dateString,
        pomodoros: 0,
        workTime: 0,
        breakTime: 0,
      });
    }
    
    return last7Days;
  } catch (error) {
    console.error('Error getting last 7 days stats:', error);
    return [];
  }
};

// Clear all statistics data
export const clearAllStats = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.SESSIONS,
      STORAGE_KEYS.DAILY_STATS,
      STORAGE_KEYS.MONTHLY_STATS,
    ]);
  } catch (error) {
    console.error('Error clearing stats:', error);
    throw error;
  }
};

// Get total statistics (last 7 days)
export const getTotalStats = async () => {
  try {
    const weekStats = await getCurrentWeekStats();
    
    return {
      totalSessions: weekStats.totalPomodoros,
      totalWorkTime: weekStats.totalWorkTime,
      totalBreakTime: weekStats.totalBreakTime,
      averageSessionLength: weekStats.averageSessionLength,
      productivityRate: weekStats.productivityRate,
      currentWeekPomodoros: weekStats.totalPomodoros,
    };
  } catch (error) {
    console.error('Error getting total stats:', error);
    return {
      totalSessions: 0,
      totalWorkTime: 0,
      totalBreakTime: 0,
      averageSessionLength: 0,
      productivityRate: 0,
      currentWeekPomodoros: 0,
    };
  }
};
