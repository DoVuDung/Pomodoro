import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  Dimensions,
  Animated,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Svg, Path, Circle, Defs, LinearGradient as SvgLinearGradient, Stop, Rect } from 'react-native-svg';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { getTotalStats, getLast7DaysStats, clearAllStats } from '../utils/statsStorage';
import { useLanguage } from '../contexts/LanguageContext';

const { width, height } = Dimensions.get('window');

interface ChartData {
  label: string;
  value: number;
  color: string;
}

interface LineChartData {
  x: number;
  y: number;
}

const StatsScreen: React.FC = () => {
  const { t } = useLanguage();
  const [animatedValue] = useState(new Animated.Value(0));
  const [barAnimations] = useState([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  const [statsData, setStatsData] = useState([
    { title: t.stats.pomodoros, value: '0', subtitle: t.stats.thisWeek },
    { title: t.stats.focusTime, value: '0h 0m', subtitle: t.stats.totalWorkTime },
    { title: t.stats.breakTime, value: '0h 0m', subtitle: t.stats.totalRestTime },
    { title: t.stats.productivity, value: '0%', subtitle: t.stats.focusRate },
  ]);

  const [weeklyData, setWeeklyData] = useState<ChartData[]>([]);
  const [lineChartData, setLineChartData] = useState<LineChartData[]>([]);

  useEffect(() => {
    loadStatsData();
    
    // Animate line chart
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 2000,
      useNativeDriver: false,
    }).start();

    // Animate bar charts with stagger
    barAnimations.forEach((anim, index) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 1000,
        delay: index * 100,
        useNativeDriver: false,
      }).start();
    });
  }, []);

  // Update stats data when language changes
  useEffect(() => {
    setStatsData([
      { title: t.stats.pomodoros, value: '0', subtitle: t.stats.thisWeek },
      { title: t.stats.focusTime, value: '0h 0m', subtitle: t.stats.totalWorkTime },
      { title: t.stats.breakTime, value: '0h 0m', subtitle: t.stats.totalRestTime },
      { title: t.stats.productivity, value: '0%', subtitle: t.stats.focusRate },
    ]);
  }, [t]);

  const loadStatsData = async () => {
    try {
      const totalStats = await getTotalStats();
      const last7Days = await getLast7DaysStats();

      // Update stats cards
      setStatsData([
        { title: t.stats.pomodoros, value: totalStats.totalSessions.toString(), subtitle: t.stats.thisWeek },
        { title: t.stats.focusTime, value: formatTime(totalStats.totalWorkTime), subtitle: t.stats.totalWorkTime },
        { title: t.stats.breakTime, value: formatTime(totalStats.totalBreakTime), subtitle: t.stats.totalRestTime },
        { title: t.stats.productivity, value: `${totalStats.productivityRate}%`, subtitle: t.stats.focusRate },
      ]);

      // Update weekly chart data
      const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const weeklyChartData = last7Days.map((day, index) => ({
        label: dayLabels[index],
        value: day.pomodoros,
        color: '#FF6B35',
      }));
      setWeeklyData(weeklyChartData);

      // Update line chart data (productivity trend)
      const lineData = last7Days.map((day, index) => ({
        x: index,
        y: day.pomodoros,
      }));
      setLineChartData(lineData);
    } catch (error) {
      console.error('Error loading stats data:', error);
    }
  };

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleClearData = () => {
    Alert.alert(
      t.stats.clearAllData,
      t.stats.clearDataConfirm,
      [
        {
          text: t.stats.cancel,
          style: 'cancel',
        },
        {
          text: t.stats.clear,
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllStats();
              await loadStatsData(); // Reload data to show zeros
              Alert.alert(t.stats.success, t.stats.dataCleared);
            } catch (error) {
              Alert.alert(t.stats.error, t.stats.clearFailed);
            }
          },
        },
      ]
    );
  };

  const createLinePath = (data: LineChartData[]) => {
    const maxY = Math.max(...data.map(d => d.y));
    const minY = Math.min(...data.map(d => d.y));
    const range = maxY - minY;
    
    const pathData = data.map((point, index) => {
      const x = (index / (data.length - 1)) * (width - 60);
      const y = 120 - ((point.y - minY) / range) * 80;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return pathData;
  };

  const renderAnimatedBar = (data: ChartData, index: number) => {
    const maxValue = Math.max(...weeklyData.map(d => d.value));
    const barHeight = (data.value / maxValue) * 100;

    return (
      <Animated.View
        key={index}
        style={[
          styles.barContainer,
          {
            transform: [
              {
                scaleY: barAnimations[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.barWrapper}>
          <View
            style={[
              styles.bar,
              {
                height: barHeight,
                backgroundColor: data.color,
              },
            ]}
          />
        </View>
        <Text style={styles.barLabel}>{data.label}</Text>
        <Text style={styles.barValue}>{data.value}</Text>
      </Animated.View>
    );
  };

  const renderAnimatedLine = () => {
    const pathData = createLinePath(lineChartData);
    
    return (
      <Svg width={width - 40} height={140} style={styles.lineChart}>
        <Defs>
          <SvgLinearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FF6B35" stopOpacity="0.8" />
            <Stop offset="100%" stopColor="#FF6B35" stopOpacity="0.1" />
          </SvgLinearGradient>
        </Defs>
        
        <Animated.View>
          <Path
            d={pathData}
            stroke="#FF6B35"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Animated dots */}
          {lineChartData.map((point, index) => {
            const x = (index / (lineChartData.length - 1)) * (width - 60);
            const maxY = Math.max(...lineChartData.map(d => d.y));
            const minY = Math.min(...lineChartData.map(d => d.y));
            const range = maxY - minY;
            const y = 120 - ((point.y - minY) / range) * 80;
            
            return (
              <AnimatedCircle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill="#FF6B35"
                opacity={animatedValue}
              />
            );
          })}
        </Animated.View>
      </Svg>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animatable.View animation="fadeInDown" delay={200} style={styles.header}>
        <Text style={styles.title}>{t.stats.title}</Text>
        <Text style={styles.subtitle}>{t.stats.subtitle}</Text>
        </Animatable.View>

        {/* Stats Cards */}
        <Animatable.View animation="fadeInUp" delay={400} style={styles.statsGrid}>
          {statsData.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statTitle}>{stat.title}</Text>
              <Text style={styles.statSubtitle}>{stat.subtitle}</Text>
            </View>
          ))}
        </Animatable.View>

        {/* Weekly Focus Chart */}
        <Animatable.View animation="fadeInUp" delay={600} style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{t.stats.weeklyPomodoros}</Text>
          <View style={styles.barChart}>
            {weeklyData.map((data, index) => renderAnimatedBar(data, index))}
          </View>
        </Animatable.View>

        {/* Progress Line Chart */}
        <Animatable.View animation="fadeInUp" delay={800} style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{t.stats.productivityTrend}</Text>
          <View style={styles.lineChartContainer}>
            {renderAnimatedLine()}
          </View>
        </Animatable.View>

        {/* Achievement Badge */}
        <Animatable.View animation="pulse" iterationCount="infinite" delay={1000} style={styles.achievementContainer}>
          <View style={styles.achievementBadge}>
            <Text style={styles.achievementIcon}>🏆</Text>
            <Text style={styles.achievementTitle}>{t.stats.pomodoroMaster}</Text>
            <Text style={styles.achievementSubtitle}>{statsData[0]?.value || '0'} {t.stats.pomodorosCompleted}</Text>
          </View>
        </Animatable.View>

        {/* Clear Data Button */}
        <Animatable.View animation="fadeInUp" delay={1200} style={styles.clearDataContainer}>
          <TouchableOpacity style={styles.clearDataButton} onPress={handleClearData}>
            <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
            <Text style={styles.clearDataText}>{t.stats.clearAllData}</Text>
          </TouchableOpacity>
        </Animatable.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  scrollView: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.7,
  },
  statsGrid: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: '#2A2A3E',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 5,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
    textAlign: 'center',
  },
  statSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.6,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#2A2A3E',
    marginHorizontal: 30,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 140,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 100,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 10,
  },
  bar: {
    width: 20,
    borderRadius: 10,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
    marginBottom: 2,
  },
  barValue: {
    fontSize: 10,
    color: '#FF6B35',
    fontWeight: '600',
  },
  lineChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineChart: {
    marginVertical: 10,
  },
  achievementContainer: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  achievementBadge: {
    backgroundColor: '#FF6B35',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  achievementIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  achievementTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  achievementSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  clearDataContainer: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  clearDataButton: {
    backgroundColor: '#DC3545',
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#DC3545',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  clearDataText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default StatsScreen;
