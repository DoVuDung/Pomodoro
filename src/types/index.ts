export interface FocusSession {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  icon: string;
  color: string;
}

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  icon: string;
}

export interface DailyRoutine {
  id: string;
  title: string;
  description: string;
  duration: number;
  icon: string;
  color: string;
  completed: boolean;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  FocusSession: { session: FocusSession };
};

export type MainTabParamList = {
  Home: undefined;
  Stats: undefined;
};
