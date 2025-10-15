import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, DailyRoutine } from '../types';
import { useLanguage, Language } from '../contexts/LanguageContext';

const { width, height } = Dimensions.get('window');

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { t, language, setLanguage } = useLanguage();

  const [dailyRoutines] = useState<DailyRoutine[]>([
    {
      id: '1',
      title: t.home.focusWork,
      description: t.home.focusWorkDesc,
      duration: 25,
      icon: 'timer',
      color: '#FF6B35',
      completed: false,
    },
    {
      id: '2',
      title: t.home.shortBreak,
      description: t.home.shortBreakDesc,
      duration: 5,
      icon: 'cafe',
      color: '#4CAF50',
      completed: false,
    },
    {
      id: '3',
      title: t.home.longBreak,
      description: t.home.longBreakDesc,
      duration: 15,
      icon: 'leaf',
      color: '#2196F3',
      completed: false,
    },
  ]);

  const handleLanguageSwitch = () => {
    const newLanguage: Language = language === 'en' ? 'vi' : 'en';
    setLanguage(newLanguage);
  };


  const handleStartSession = (routine: DailyRoutine) => {
    navigation.navigate('FocusSession', {
      session: {
        id: routine.id,
        title: routine.title,
        description: routine.description,
        duration: routine.duration,
        icon: routine.icon,
        color: routine.color,
      },
    });
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      
      {/* Top section with greeting */}
      <View style={styles.topSection}>
        <View style={styles.headerRow}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{t.home.greeting}</Text>
            <Text style={styles.subtitle}>{t.home.subtitle}</Text>
          </View>
          <TouchableOpacity style={styles.languageButton} onPress={handleLanguageSwitch}>
            <Ionicons name="language" size={24} color="#FF6B35" />
            <Text style={styles.languageText}>
              {language === 'en' ? 'VI' : 'EN'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>


      {/* Daily Routine Section */}
      <View style={styles.routineSection}>
        <Text style={styles.sectionTitle}>{t.home.pomodoroSessions}</Text>
        
        <View style={styles.routineContainer}>
          {dailyRoutines.map((routine) => (
            <TouchableOpacity
              key={routine.id}
              style={styles.routineCard}
              onPress={() => handleStartSession(routine)}
            >
              <View style={styles.routineCardContent}>
                <View style={styles.routineLeft}>
                  <View style={[styles.iconContainer, { backgroundColor: routine.color }]}>
                    <Ionicons name={routine.icon as any} size={24} color="#FFFFFF" />
                  </View>
                  <View style={styles.routineTextContainer}>
                    <Text style={styles.routineTitle}>{routine.title}</Text>
                    <Text style={styles.routineDescription}>{routine.description}</Text>
                  </View>
                </View>
                <Text style={styles.routineDuration}>{routine.duration} {t.home.minutes}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  topSection: {
    paddingTop: 60,
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 20,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
  },
  languageText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  routineSection: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    paddingTop: 30,
    paddingHorizontal: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  routineContainer: {
    flex: 1,
  },
  routineCard: {
    backgroundColor: '#2A2A3E',
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  routineCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  routineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  routineTextContainer: {
    flex: 1,
  },
  routineTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  routineDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  routineDuration: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
});

export default HomeScreen;
