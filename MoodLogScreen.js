import React, {useEffect, useMemo, useRef, useState} from 'react';
import {View,Text,TouchableOpacity,StyleSheet,Dimensions,FlatList,Modal,Animated,Easing,Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '@react-navigation/native';
import Slider from '@react-native-community/slider';

const screenWidth = Dimensions.get('window').width;
const GAP = 12;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let thumbColor;
if (Platform.OS === 'ios')
{
  thumbColor = '#ffffff';
} 
else 
{
  thumbColor = moodColor;
}
function pad(n) 
{
  if (n < 10) 
  {
    return '0' + n;
  }
  return '' + n;
}

function keyFromDate(d) 
{
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function isSameDay(a, b) 
{
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}

function getMonthMatrix(anchor) 
{
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  const weeks = [];
  for (let w = 0; w < 6; w++) 
    {
    const week = [];
    for (let d = 0; d < 7; d++) 
    {
      const cell = new Date(start);
      cell.setDate(start.getDate() + (w * 7 + d));
      week.push(cell);
    }
    weeks.push(week);
  }
  return weeks;
}

const DAY_SIZE = Math.floor((screenWidth - 32 - GAP * 6) / 7);
const WEEK_STRIP_HEIGHT = DAY_SIZE + 8;
const TICKS = [0, 25, 50, 75, 100];

const MOOD_META = [
  {name: 'Sad', color: '#2196F3'},
  {name: 'Stressed', color: '#F44336'},
  {name: 'Neutral', color: '#FFC107'},
  {name: 'Happy', color: '#4CAF50'},
  {name: 'Great', color: '#2E7D32'},
];
const MOOD_BY_INDEX = MOOD_META.map(m => m.name);

function nearestTickIndex(v) 
{
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < TICKS.length; i++) 
  {
    const dist = Math.abs(v - TICKS[i]);
    if (dist < bestDist) 
    {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export default function MoodLogScreen() 
{
  const {colors} = useTheme();

  const [monthAnchor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [logs, setLogs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [sliderValue, setSliderValue] = useState(TICKS[2]);
  const [tickIndex, setTickIndex] = useState(2);
  const [trackWidth, setTrackWidth] = useState(0);

  let moodColor;
  if (MOOD_META[tickIndex]) 
  {
    moodColor = MOOD_META[tickIndex].color;
  }
  else 
  {
    moodColor = colors.primary;
  }

  const weeks = useMemo(() => getMonthMatrix(monthAnchor), [monthAnchor]);
  const weekIndexOf = (date) => {
    for (let i = 0; i < weeks.length; i++) 
    {
      if (weeks[i].some((d) => isSameDay(d, date))) 
      {
        return i;
      }
    }
    return -1;
  };

  const listRef = useRef(null);
  let defaultWeekIdx = weekIndexOf(new Date());
  if (defaultWeekIdx < 0) 
  {
    defaultWeekIdx = 0;
  }
  const [currentWeekIndex, setCurrentWeekIndex] = useState(defaultWeekIdx);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('moodLogs');
      if (raw) 
      {
        setLogs(JSON.parse(raw));
      } 
      else 
      {
        setLogs([]);
      }
    })();
  }, []);

  const loggedSet = useMemo(() => {
    const s = new Set();
    for (const e of logs) 
    {
      let k;
      if (e.date) 
      {
        k = e.date;
      } 
      else if (e.id) 
      {
        k = keyFromDate(new Date(e.id));
      } 
      else 
      {
        k = null;
      }
      if (k) 
      {
        s.add(k);
      }
    }
    return s;
  }, [logs]);

  useEffect(() => {
    const idx = weekIndexOf(new Date());
    if (idx >= 0 && listRef.current) 
    {
      setTimeout(() => {
        listRef.current.scrollToIndex({index: idx, animated: false});
        setCurrentWeekIndex(idx);
      }, 0);
    }
  }, []);

  useEffect(() => {
    const idx = weekIndexOf(selectedDate);
    if (idx >= 0 && idx !== currentWeekIndex && listRef.current) 
    {
      listRef.current.scrollToIndex({index: idx, animated: true});
      setCurrentWeekIndex(idx);
    }
  }, [selectedDate]);

  const saveMood = async () => {
    const mood = MOOD_BY_INDEX[tickIndex];
    const dateKey = keyFromDate(selectedDate);
    const entry = {id: Date.now(), mood, date: dateKey};
    const updated = [entry, ...logs];
    await AsyncStorage.setItem('moodLogs', JSON.stringify(updated));
    setLogs(updated);
    console.log('Mood logged:', mood); 
    setShowModal(false);
  };

  const headerTitle = useMemo(() => {
    const week = weeks[currentWeekIndex] || weeks[0];
    const mid = week[3] || new Date();
    return mid.toLocaleString(undefined, {month: 'long', year: 'numeric'});
  }, [weeks, currentWeekIndex]);

  const getItemLayout = (_d, index) => ({
    length: screenWidth,
    offset: screenWidth * index,
    index
  });

  const onViewableItemsChanged = useRef(({viewableItems}) => {
    if (viewableItems && viewableItems.length) 
    {
      const idx = viewableItems[0].index;
      if (typeof idx === 'number') 
      {
        setCurrentWeekIndex(idx);
      }
    }
  }).current;
  const viewConfigRef = useRef({viewAreaCoveragePercentThreshold: 60});

  const goPrevWeek = () => {
    let idx = currentWeekIndex - 1;
    if (idx < 0) 
    {
      idx = 0;
    }
    listRef.current.scrollToIndex({index: idx, animated: true});
    setCurrentWeekIndex(idx);
  };
  const goNextWeek = () => {
    let idx = currentWeekIndex + 1;
    if (idx > weeks.length - 1) 
    {
      idx = weeks.length - 1;
    }
    listRef.current.scrollToIndex({index: idx, animated: true});
    setCurrentWeekIndex(idx);
  };

  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const pulse3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!showModal) return;
    const mkLoop = (anim, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {toValue: 1, duration: 2000, easing: Easing.out(Easing.quad), useNativeDriver: true}),
          Animated.timing(anim, {toValue: 0, duration: 0, useNativeDriver: true}),
        ])
      );
    const l1 = mkLoop(pulse1, 0);
    const l2 = mkLoop(pulse2, 600);
    const l3 = mkLoop(pulse3, 1200);
    l1.start(); l2.start(); l3.start();
    return () => {l1.stop(); l2.stop(); l3.stop(); pulse1.setValue(0); pulse2.setValue(0); pulse3.setValue(0);};
  }, [showModal]);

  const ringStyle = (anim, clr) => ({
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: clr,
    opacity: anim.interpolate({inputRange: [0, 1], outputRange: [0.15, 0]}),
    transform: [{scale: anim.interpolate({inputRange: [0, 1], outputRange: [0.4, 1.4]})}],
  });

  const onSliderChange = (v) => {
    setSliderValue(v);
    setTickIndex(nearestTickIndex(v));
  };
  const onSlidingComplete = (v) => {
    const idx = nearestTickIndex(v);
    setTickIndex(idx);
    setSliderValue(TICKS[idx]);
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={goPrevWeek} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Ionicons name="chevron-back" size={22} color={colors.text}/>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, {color: colors.text}]}>{headerTitle}</Text>
        <TouchableOpacity onPress={goNextWeek} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Ionicons name="chevron-forward" size={22} color={colors.text}/>
        </TouchableOpacity>
      </View>

      <View style={styles.weekHeader}>
        {DAY_NAMES.map((d, i) => (
          <Text key={'wd-' + i} style={[styles.weekLabel, {color: colors.text + '99', width: DAY_SIZE}]}>
            {d}
          </Text>
        ))}
      </View>

      <FlatList
        ref={listRef}
        data={weeks}
        keyExtractor={(_w, i) => 'w-' + i}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfigRef.current}
        style={{height: WEEK_STRIP_HEIGHT, flexGrow: 0, marginBottom: 12}}
        contentContainerStyle={{height: WEEK_STRIP_HEIGHT}}
        renderItem={({item: week}) => (
          <View style={{width: screenWidth, height: WEEK_STRIP_HEIGHT, justifyContent: 'center'}}>
            <View style={[styles.weekRow, {paddingHorizontal: 16, height: WEEK_STRIP_HEIGHT, alignItems: 'center'}]}>
              {week.map((dateObj, di) => {
                const selected = isSameDay(dateObj, selectedDate);
                const k = keyFromDate(dateObj);
                const hasLog = loggedSet.has(k);

                let dayBgColor;
                let dayBorderWidth;
                let dayTextColor;
                let dayFontWeight;
                let logDotColor;

                if (selected) 
                {
                  dayBgColor = colors.primary;
                  dayBorderWidth = 0;
                  dayTextColor = colors.background;
                  dayFontWeight = '700';
                  logDotColor = colors.background;
                } 
                else 
                {
                  dayBgColor = colors.card;
                  dayBorderWidth = 1;
                  dayTextColor = colors.text;
                  dayFontWeight = '500';
                  logDotColor = colors.primary;
                }

                return (
                  <TouchableOpacity
                    key={'d-' + k + '-' + di}
                    onPress={() => {setSelectedDate(dateObj); setShowModal(true);}}
                    activeOpacity={0.8}
                    style={{
                      width: DAY_SIZE,
                      height: DAY_SIZE,
                      borderRadius: DAY_SIZE / 2,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: dayBgColor,
                      borderWidth: dayBorderWidth,
                      borderColor: colors.border,
                    }}
                  >
                    <Text style={{color: dayTextColor, fontWeight: dayFontWeight}}>
                      {dateObj.getDate()}
                    </Text>
                    {hasLog && (
                      <View
                        style={{
                          position: 'absolute',
                          bottom: 6,
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: logDotColor,
                        }}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      />

      <View style={{paddingHorizontal: 16}}>
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          style={[styles.logButton, {borderColor: colors.border, backgroundColor: colors.card}]}
          activeOpacity={0.85}
        >
          <Ionicons name="pulse-outline" size={18} color={colors.text} />
          <Text style={[styles.logButtonText, {color: colors.text}]}>Log mood</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.sheet, {backgroundColor: colors.card}]}>
            <View style={[styles.handle, {backgroundColor: colors.border}]} />

            <View style={styles.sheetTopRow}>
              <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Text style={{color: colors.text, fontSize: 16, fontWeight: '600'}}>Cancel</Text>
              </TouchableOpacity>

              <View style={[styles.datePill, {backgroundColor: colors.background, borderColor: colors.border}]}>
                <Ionicons name="calendar-outline" size={14} color={colors.text}/>
                <Text style={{color: colors.text, marginLeft: 6, fontWeight: '600'}}>
                  {selectedDate.toLocaleString(undefined, {day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit'})}
                </Text>
              </View>
            </View>

            <View style={styles.pulseWrap}>
              <Animated.View style={ringStyle(pulse1, moodColor)}/>
              <Animated.View style={ringStyle(pulse2, moodColor)}/>
              <Animated.View style={ringStyle(pulse3, moodColor)}/>
              <View style={[styles.pulseCore, {backgroundColor: moodColor, borderColor: colors.background}]}/>
            </View>

            <Text style={[styles.feelingLead, {color: colors.text}]}>I'm feeling</Text>
            <Text style={[styles.moodBig, {color: moodColor}]}>{MOOD_BY_INDEX[tickIndex]}</Text>

            <View style={styles.sliderWrap} onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>


            <Slider
              style={{width: '100%'}}
              minimumValue={0}
              maximumValue={100}
              step={1}
              value={sliderValue}
              onValueChange={onSliderChange}
              onSlidingComplete={onSlidingComplete}
              minimumTrackTintColor={moodColor}
              maximumTrackTintColor={colors.border}
              thumbTintColor={thumbColor}
            />

            </View>

            <TouchableOpacity onPress={saveMood} activeOpacity={0.9} style={[styles.primaryBtn, {backgroundColor: colors.text}]}>
              <Text style={[styles.primaryBtnText, {color: colors.background}]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: 
  { 
    flex: 1, 
    paddingTop: 16 
  },
  headerRow: 
  { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    marginBottom: 6 
  },
  monthTitle: 
  { 
    fontSize: 20, 
    fontWeight: '600' 
  },
  weekHeader: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    marginBottom: 6 
  },
  weekLabel: 
  { 
    textAlign: 'center', 
    fontSize: 12, 
    fontWeight: '600' 
  },
  weekRow: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  logButton: 
  { 
    alignSelf: 'flex-end', 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 12, 
    paddingVertical: 8, 
    borderRadius: 10, 
    borderWidth: 1 
  },
  logButtonText: 
  { 
    marginLeft: 8, 
    fontWeight: '600' 
  },
  modalBackdrop: 
  { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.35)', 
    justifyContent: 'flex-end' 
  },
  sheet: 
  {
    borderTopLeftRadius: 18, 
    borderTopRightRadius: 18, 
    paddingBottom: 24, 
    paddingTop: 8, 
    paddingHorizontal: 16 
  },
  handle: 
  { 
    alignSelf: 'center', 
    width: 64, 
    height: 4, 
    borderRadius: 2, 
    marginBottom: 8 
  },
  sheetTopRow: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  datePill: 
  { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 10, 
    paddingVertical: 6, 
    borderRadius: 12,    
    borderWidth: 1
  },
  pulseWrap: 
  {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    width: 220,
    height: 220,
    alignSelf: 'center'
  },
  pulseCore: 
  {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
  },
  feelingLead: 
  {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8
  },
  moodBig: 
  {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20
  },
  sliderWrap: 
  {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 30
  },
  primaryBtn: 
  {
    marginHorizontal: 20,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryBtnText: 
  {
    fontSize: 16,
    fontWeight: '600'
  },
});

