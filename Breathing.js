import React, {useRef, useState, useEffect} from "react";
import {View,Text,StyleSheet,TouchableOpacity,Animated,Easing} from "react-native";
import {useTheme} from "@react-navigation/native";

const BREATH_DURATION = 5000; 
const TOTAL_SECS = BREATH_DURATION / 1000; 
const CIRCLE_SIZE = 150;

export default function BreathingScreen() 
{
  const {colors} = useTheme();
  const scale = useRef(new Animated.Value(0.5)).current;
  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const pulse3 = useRef(new Animated.Value(0)).current;

  const [phase, setPhase] = useState("Ready");
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const clearCountdown = () => {
    if (intervalRef.current) 
    {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startCountdown = (isInhale) => {
    clearCountdown();

    if (isInhale) 
    {
      let count = 1;
      setRemaining(count);
      intervalRef.current = setInterval(() => {
        if (count >= TOTAL_SECS) 
        {
          clearCountdown();
        } 
        else 
        {
          count = count + 1;
          setRemaining(count);
        }
      }, 1000);
    } 
    else 
    {
      let count = TOTAL_SECS;
      setRemaining(count);
      intervalRef.current = setInterval(() => {
        if (count <= 1) 
        {
          clearCountdown();
          setRemaining(0);
        } 
        else 
        {
          count = count - 1;
          setRemaining(count);
        }
      }, 1000);
    }
  };

  const startPhase = (index) => {
    if (index === 0) 
    {
      setPhase("Breathe In");
      scale.setValue(0.5);
      startCountdown(true);

      Animated.timing(scale, {
        toValue: 1,
        duration: BREATH_DURATION,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start((status) => {
        if (status && status.finished && running) 
        {
          startPhase(1);
        }
      });
    } 
    else 
    {
      setPhase("Breathe Out");
      scale.setValue(1);
      startCountdown(false);

      Animated.timing(scale, {
        toValue: 0.5,
        duration: BREATH_DURATION,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start((status) => {
        if (status && status.finished && running) 
        {
          startPhase(0);
        }
      });
    }
  };

  useEffect(() => {
    const mkLoop = (anim, delayMs) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
    };

    let l1 = null;
    let l2 = null;
    let l3 = null;

    if (!running) 
    {
      l1 = mkLoop(pulse1, 0);
      l2 = mkLoop(pulse2, 600);
      l3 = mkLoop(pulse3, 1200);
      l1.start();
      l2.start();
      l3.start();
      setPhase("Ready");
      setRemaining(0);
    } 
    else 
    {
      if (l1 && l1.stop) l1.stop();
      if (l2 && l2.stop) l2.stop();
      if (l3 && l3.stop) l3.stop();
      pulse1.setValue(0);
      pulse2.setValue(0);
      pulse3.setValue(0);
    }

    return () => {
      if (l1 && l1.stop) l1.stop();
      if (l2 && l2.stop) l2.stop();
      if (l3 && l3.stop) l3.stop();
    };
  }, [running, pulse1, pulse2, pulse3]);

  useEffect(() => {
    if (running) 
    {
      startPhase(0);
    } 
    else 
    {
      clearCountdown();
      setPhase("Ready");
      setRemaining(0);
      scale.stopAnimation();
      scale.setValue(0.5);
    }
    return clearCountdown;
  }, [running]);

  const ringStyle = (anim) => {
    return {
      position: "absolute",
      width: 220,
      height: 220,
      borderRadius: 110,
      backgroundColor: colors.primary,
      opacity: anim.interpolate({inputRange: [0, 1], outputRange: [0.15, 0]}),
      transform: [
        {
          scale: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.4, 1.4],
          }),
        },
      ],
    };
  };

  let buttonLabel = "Start";
  if (running) 
  {
    buttonLabel = "Stop";
  }

  let circleScale = 1;
  if (running) 
  {
    circleScale = scale;
  }

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <Text style={[styles.phase, {color: colors.text}]}>{phase}</Text>

      <View style={styles.pulseContainer}>
        {!running && <Animated.View style={ringStyle(pulse1)}/>}
        {!running && <Animated.View style={ringStyle(pulse2)}/>}
        {!running && <Animated.View style={ringStyle(pulse3)}/>}

        <Animated.View
          style={[
            styles.circle,
            {
              backgroundColor: colors.primary,
              transform: [{scale: circleScale}],
            },
          ]}
        >
          {running && (
            <Text style={styles.number}>
              {remaining}
            </Text>
          )}
        </Animated.View>
      </View>

      <TouchableOpacity
        style={[styles.button, {backgroundColor: colors.primary}]}
        onPress={() => {
          setRunning(function (prev) {
            return !prev;
          });
        }}
      >
        <Text style={styles.buttonText}>
          {buttonLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: 
  { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
  },

  phase: 
  { 
    fontSize: 24, 
    marginBottom: 24, 
    fontWeight: "500" 
  },

  pulseContainer: 
  {
    width: CIRCLE_SIZE * 1.6,
    height: CIRCLE_SIZE * 1.6,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32
  },

  circle: 
  {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    justifyContent: "center",
    alignItems: "center"
  },

  number: 
  { 
    fontSize: 48,
    fontWeight: "bold", 
    color: "#ffffff" 
  },

  button: 
  { 
    paddingVertical: 14, 
    paddingHorizontal: 32, 
    borderRadius: 8 
  },

  buttonText: {
    fontSize: 18, 
    fontWeight: "500", 
    color: "#ffffff" 
  },
});
