import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated,
} from 'react-native';
import { Svg, Path, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { savePomodoroSession } from '../utils/statsStorage';
import { useLanguage } from '../contexts/LanguageContext';

const { width, height } = Dimensions.get('window');

type FocusSessionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'FocusSession'>;
type FocusSessionScreenRouteProp = RouteProp<RootStackParamList, 'FocusSession'>;

interface Props {
  navigation: FocusSessionScreenNavigationProp;
  route: FocusSessionScreenRouteProp;
}

const FocusSessionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { session } = route.params;
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState(session.duration * 60); // Convert to seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionType, setSessionType] = useState<'work' | 'break'>(
    session.duration === 25 ? 'work' : 'break'
  );
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsPaused(false);
            // Handle Pomodoro cycle completion
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused]);

  useEffect(() => {
    const progress = (session.duration * 60 - timeLeft) / (session.duration * 60);
    Animated.timing(progressAnimation, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, session.duration, progressAnimation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (isRunning) {
      setIsPaused(!isPaused);
    } else {
      setIsRunning(true);
      setIsPaused(false);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(session.duration * 60);
  };

  const handleSessionComplete = async () => {
    try {
      // Save the completed session to local storage
      await savePomodoroSession({
        type: sessionType,
        duration: session.duration,
      });

      // Show completion message and suggest next session
      if (sessionType === 'work') {
        // After work session, suggest break
        alert(t.focusSession.greatWork);
      } else {
        // After break, suggest work
        alert(t.focusSession.breakOver);
      }
    } catch (error) {
      console.error('Error saving session:', error);
      // Still show the completion message even if saving fails
      if (sessionType === 'work') {
        alert(t.focusSession.greatWork);
      } else {
        alert(t.focusSession.breakOver);
      }
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const progress = (session.duration * 60 - timeLeft) / (session.duration * 60);
  const circumference = 2 * Math.PI * 120; // radius = 120
  const strokeDashoffset = circumference - (progress * circumference);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="notifications" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Timer Section */}
      <View style={styles.timerSection}>
        <View style={styles.timerContainer}>
          <Svg width={280} height={280} style={styles.timerSvg}>
            {/* Background circle */}
            <Circle
              cx="140"
              cy="140"
              r="120"
              stroke="#2A2A3E"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Progress circle */}
            <Circle
              cx="140"
              cy="140"
              r="120"
              stroke="#FF6B35"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 140 140)"
            />
          </Svg>
          
          <View style={styles.timerContent}>
            <View style={[styles.iconContainer, { backgroundColor: session.color }]}>
              <Ionicons name={session.icon as any} size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.sessionTitle}>{session.title}</Text>
                    <Text style={styles.sessionType}>
                      {sessionType === 'work' ? t.focusSession.focusTime : t.focusSession.breakTime}
                    </Text>
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          </View>
        </View>
      </View>


      {/* Timer Controls */}
      <View style={styles.timerControls}>
        <TouchableOpacity style={styles.controlButton} onPress={handleReset}>
          <Ionicons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
          <Ionicons 
            name={isRunning && !isPaused ? "pause" : "play"} 
            size={32} 
            color="#FFFFFF" 
          />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="settings" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  headerButton: {
    padding: 10,
  },
  headerRight: {
    flexDirection: 'row',
  },
  timerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  timerContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerSvg: {
    position: 'absolute',
  },
  timerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  sessionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
    textAlign: 'center',
  },
  sessionType: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 10,
    textAlign: 'center',
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'monospace',
  },
  timerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A2E',
    paddingVertical: 30,
    paddingHorizontal: 50,
  },
  controlButton: {
    padding: 15,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 30,
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default FocusSessionScreen;
