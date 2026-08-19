import React, {useMemo, useState, useCallback} from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {StatusBar, SafeAreaView, Platform, View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {NavigationContainer, useNavigation, useTheme, useFocusEffect} from '@react-navigation/native';
import {createDrawerNavigator, DrawerToggleButton } from '@react-navigation/drawer';
import {Ionicons} from '@expo/vector-icons';

import HomeScreen from './screens/HomeScreen';
import MoodLogScreen from './screens/MoodLogScreen';
import BreathingScreen from './screens/Breathing';
import HistoryScreen from './screens/HistoryScreen';
import JournalScreen from './screens/JournalScreen';
import StepsScreen from './screens/StepsScreen';
import ProfileScreen from './screens/profile';

import {ThemeContext} from './theme-context';
import {makeTheme} from './theme';

const Drawer = createDrawerNavigator();

function HeaderRight() {
  const {colors} = useTheme();
  const navigation = useNavigation();
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      (async () => {
        try 
        {
          const raw = await AsyncStorage.getItem('profileNotifications');
          let n = parseInt(raw || '0', 10);
          if (Number.isNaN(n)) n = 0;
          if (isActive) setCount(n);
        } 
        catch (e) 
        {
          if (isActive) setCount(0);
        }
      })();
      return () => {isActive = false; };
    }, [])
  );

  const goProfile = () => {
    navigation.navigate('Profile');
  };

  const label = count > 99 ? '99+' : String(count);
  const showBadge = count && count > 0;

  return (
    <View style={{flexDirection: 'row', alignItems: 'center', marginRight: 8}}>
      <View style={{marginHorizontal: 6}}>
        <TouchableOpacity
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
        >
          <Ionicons name="notifications-outline" size={26} color={colors.text}/>
        </TouchableOpacity>
        {showBadge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{label}</Text>
          </View>
        ) : null}
      </View>

      <View style={{marginHorizontal: 6}}>
        <TouchableOpacity
          onPress={goProfile}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
        >
          <Ionicons name="person-circle-outline" size={28} color={colors.text}/>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const theme = useMemo(() => makeTheme(isDark), [isDark]);

  const themeContextValue = useMemo(
    () => ({isDark, toggleTheme: () => setIsDark(function (d) {return !d;})}),
    [isDark]
  );

  return (
    <>
      <SafeAreaView style={{flex: 0, backgroundColor: theme.colors.card}}/>
      <StatusBar
        backgroundColor={Platform.OS === 'android' ? theme.colors.card : undefined}
        barStyle={theme.dark ? 'light-content' : 'dark-content'}
        translucent={false}
      />
      <GestureHandlerRootView style={{flex: 1}}>
        <ThemeContext.Provider value={themeContextValue}>
          <NavigationContainer theme={theme}>
            <Drawer.Navigator
              initialRouteName="Home"
              screenOptions={({navigation}) => ({
                headerShown: true,
                headerStyle: {backgroundColor: theme.colors.card},
                headerTintColor: theme.colors.text,
                drawerStyle: {width: 250, backgroundColor: theme.colors.background},
                drawerActiveTintColor: theme.colors.primary,
                drawerInactiveTintColor: theme.colors.text,
                sceneContainerStyle: {backgroundColor: theme.colors.background},
                headerLeft: () => (
                  <DrawerToggleButton tintColor={theme.colors.text}/>
                ),
                headerRight: () => <HeaderRight/>,
              })}
            >
              <Drawer.Screen name="Home" component={HomeScreen}/>
              <Drawer.Screen name="Journal" component={JournalScreen}/>
              <Drawer.Screen name="Log Mood" component={MoodLogScreen}/>
              <Drawer.Screen name="Breathing" component={BreathingScreen}/>
              <Drawer.Screen name="Steps" component={StepsScreen}/>
              <Drawer.Screen name="History" component={HistoryScreen}/>
              <Drawer.Screen name="Profile" component={ProfileScreen}/>
            </Drawer.Navigator>
          </NavigationContainer>
        </ThemeContext.Provider>
      </GestureHandlerRootView>
    </>
  );
}

const styles = StyleSheet.create({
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
