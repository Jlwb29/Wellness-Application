import React, {useState,useCallback,useEffect,useLayoutEffect} from 'react';
import {ScrollView,View,Text,Dimensions,StyleSheet,ActivityIndicator,TouchableOpacity,RefreshControl,Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {PieChart} from 'react-native-chart-kit';
import {Ionicons} from '@expo/vector-icons';
import {useTheme, useIsFocused} from '@react-navigation/native';

const screenWidth = Dimensions.get('window').width;
const CARD_WIDTH = (screenWidth - 4 * 16) / 3;
const MOODS = [
  {name: 'Happy', color: '#25f3219f'},
  {name: 'Stressed', color: '#F44336'},
  {name: 'Neutral', color: '#FFC107'},
  {name: 'Sad', color: '#2196F3'},
  {name: 'Great', color: '#4CAF50'}
];

const quickActions = [
  {id: 'log', title: 'Log Mood', icon: 'create-outline', screen: 'Log Mood'},
  {id: 'journal', title: 'Journal', icon: 'book-outline', screen: 'Journal'},
  {id: 'breathe', title: 'Breathe', icon: 'water-outline', screen: 'Breathing'},
  {id: 'history', title: 'History', icon: 'time-outline', screen: 'History'},
  {id: 'profile', title: 'Profile', icon: 'settings-outline', screen: 'Profile'},
  {id: 'steps', title: 'Steps', icon: 'walk-outline', screen: 'Steps'}
];

function HeaderIcon({name, color, onPress, badgeCount}) 
{
  let label = '';
  if (typeof badgeCount === 'number') 
  {
    label = String(badgeCount);
    if (badgeCount > 99) label = '99+';
  }

  let badge = null;
  if (badgeCount && badgeCount > 0) 
  {
    badge = (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{label}</Text>
      </View>
    );
  }

  return (
    <View style={{marginHorizontal: 6}}>
      <TouchableOpacity
        onPress={onPress}
        hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
      >
        <Ionicons name={name} size={28} color={color} />
      </TouchableOpacity>
      {badge}
    </View>
  );
}

export default function DashboardScreen({navigation}) 
{
  const {colors} = useTheme();
  const isFocused = useIsFocused();

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  const [data, setData] = useState(
    MOODS.map((m) => ({
      name: m.name,
      population: 0,
      color: m.color,
      legendFontColor: colors.text,
      legendFontSize: 14,
    }))
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{flexDirection: 'row', alignItems: 'center', marginRight: 8}}>
          <HeaderIcon
            name="notifications-outline"
            color={colors.text}
            badgeCount={notificationCount}
          />
          <HeaderIcon
            name="person-circle-outline"
            color={colors.text}
            badgeCount={0}
            onPress={() => navigation.navigate('Profile')}
          />
        </View>
      ),
    });
  }, [navigation, colors.text, notificationCount]);

  const loadNotificationCount = useCallback(async () => {
    try 
    {
      const raw = await AsyncStorage.getItem('profileNotifications');
      let n = parseInt(raw || '0', 10);
      if (Number.isNaN(n)) n = 0;
      setNotificationCount(n);
    } 
    catch 
    {
      setNotificationCount(0);
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    let gotQuote = false;

    try 
    {
      const res = await fetch('https://zenquotes.io/api/random?cacheBust=' + Date.now());
      const arr = await res.json();
      if (Array.isArray(arr) && arr.length > 0) 
      {
        setQuote({ text: arr[0].q, author: arr[0].a });
        gotQuote = true;
      }
    } 
    catch (e) 
    {
      console.warn('ZenQuotes failed:', e);
    }
    if (!gotQuote) 
    {
      setQuote({
        text: 'Be yourself; everyone else is already taken.',
        author: 'Oscar Wilde',
      });
    }
    setLoading(false);

    try 
    {
      const raw = await AsyncStorage.getItem('moodLogs');
      const logs = raw ? JSON.parse(raw) : [];
      const counts = MOODS.map((m) => logs.filter((l) => l.mood === m.name).length);
      setData(
        MOODS.map((m, i) => ({
          name: m.name,
          population: counts[i],
          color: m.color,
          legendFontColor: colors.text,
          legendFontSize: 14,
        }))
      );
    } 
    catch (e) 
    {
      console.warn('Loading moodLogs failed:', e);
      setData(
        MOODS.map((m) => ({
          name: m.name,
          population: 0,
          color: m.color,
          legendFontColor: colors.text,
          legendFontSize: 14,
        }))
      );
    }

    await loadNotificationCount();
  }, [colors.text, loadNotificationCount]);

  useEffect(() => {
    if (isFocused) 
    {
      reload();
    }
  }, [isFocused, reload]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  let quoteText = '';
  let quoteAuthor = '';
  if (quote && typeof quote === 'object') 
  {
    quoteText = quote.text || '';
    quoteAuthor = quote.author || '';
  }

  return (
    <ScrollView
      style={[styles.scrollView, {backgroundColor: colors.background}]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <Text style={[styles.welcome, {color: colors.text}]}>
        Welcome Back, Jeremy!
      </Text>

      <View style={[styles.quoteContainer, {backgroundColor: colors.card}]}>
        {loading ? (
          <ActivityIndicator size="small" color={colors.text}/>
        ) : (
          <>
            <Text style={[styles.quoteText, {color: colors.text}]}>
              “{quoteText}”
            </Text>
            <Text style={[styles.quoteAuthor, {color: colors.text}]}>
              — {quoteAuthor}
            </Text>
          </>
        )}
      </View>

      <Text style={[styles.title, {color: colors.text}]}>
        Mood Distribution
      </Text>
      <PieChart
        data={data}
        width={screenWidth - 32}
        height={220}
        chartConfig={{
          color:      () => colors.text,
          labelColor: () => colors.text,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="16"
        absolute
      />

      <View style={styles.quickActionGrid}>
        {quickActions.map((act) => (
          <TouchableOpacity
            key={act.id}
            style={[styles.tile, {backgroundColor: colors.card}]}
            activeOpacity={0.7}
            onPress={() => navigation.navigate(act.screen)}
          >
            <Ionicons name={act.icon} size={28} color={colors.text}/>
            <Text style={[styles.tileText, {color: colors.text}]}>
              {act.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {flex: 1},
  contentContainer: {padding: 16, alignItems: 'center'},

  welcome: 
  {
    fontSize: 20, 
    fontWeight: '500',
    alignSelf: 'flex-start',
    marginBottom: 12
  },

  quoteContainer: 
  {
    width: '100%',
    marginBottom: 20,
    padding: 16, 
    borderRadius: 8
  },

  quoteText:   
  {
    fontSize: 16, 
    fontStyle: 'italic',
    textAlign: 'center', 
    marginBottom: 8
  },

  quoteAuthor: 
  {
    fontSize: 14, 
    fontWeight: '500',
    textAlign: 'right'
  },

  title: 
  {
    fontSize: 22, 
    fontWeight: '600',
    marginTop: 24, 
    marginBottom: 12
  },

  quickActionGrid: 
  {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 24
  },

  tile: 
  {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4
  },

  tileText: 
  {
    fontSize: 14, 
    fontWeight: '500',
    textAlign: 'center', 
    marginTop: 6
  },

  badge: 
  {
    position: 'absolute',
    top: -4,
    right: -2,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: '#FF5252',
    alignItems: 'center',
    justifyContent: 'center'
  },

  badgeText:
  {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700'
  },
});
