import React, {useState, useEffect, useRef} from 'react';
import {View,Text,StyleSheet,Animated,} from 'react-native';
import {Pedometer} from 'expo-sensors';
import Svg, {Circle} from 'react-native-svg';
import {useTheme} from '@react-navigation/native';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const STEP_GOAL = 10000;
const RING_SIZE = 200;
const STROKE_WIDTH = 12;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function StepCheckinScreen() 
{
  const {colors} = useTheme();
  const [steps, setSteps] = useState(0);
  const [available, setAvailable] = useState(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let subscription;
    Pedometer.isAvailableAsync().then(
      avail => setAvailable(avail),
      err   => console.error(err)
    );
    subscription = Pedometer.watchStepCount(result => {
      setSteps(result.steps);
    });
    return () => subscription && subscription.remove();
  }, []);

  useEffect(() => {
    const progress = Math.min(steps / STEP_GOAL, 1);
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [steps, progressAnim]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <Text style={[styles.title, {color: colors.text}]}>
        Steps Today
      </Text>

      <View style={styles.ringContainer}>
        <Svg width={RING_SIZE} height={RING_SIZE}>
          <Circle
            stroke={colors.border}
            fill="none"
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
          />
          <AnimatedCircle
            stroke={colors.primary}
            fill="none"
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </Svg>
        <Text style={[styles.steps, {color: colors.text}]}>
          {steps}
        </Text>
      </View>

      {available === false && (
        <Text style={[styles.unavailableText, {color: colors.text}]}>
          Pedometer not available on this device.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: 
  {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 16
  },
  
  title: 
  {
    fontSize: 24,
    marginBottom: 16, 
    fontWeight: '500'
  },

  ringContainer: 
  {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },

  steps: 
  {
    position: 'absolute',
    fontSize: 36,
    fontWeight: 'bold'
  },

  unavailableText: 
  {
    marginTop: 16
  },
});
