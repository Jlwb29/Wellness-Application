import React, {useState, useEffect, useLayoutEffect} from 'react';
import {View,Text,FlatList,StyleSheet,TouchableOpacity,Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTheme} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';

export default function HistoryScreen({navigation}) 
{
  const {colors} = useTheme();
  const [logs, setLogs] = useState([]);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('moodLogs');
      setLogs(raw ? JSON.parse(raw) : []);
    })();
  }, []);

  useLayoutEffect(() => {
    let iconName = 'create-outline';
    if (editMode) {
      iconName = 'close-outline';
    }

    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setEditMode(em => !em)}
          style={styles.headerButton}
        >
          <Ionicons
            name={iconName}
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, editMode, colors.text]);

  const deleteLog = id =>
    Alert.alert(
      'Delete Entry',
      'Confirm delete this entry',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const filtered = logs.filter(l => l.id !== id);
            await AsyncStorage.setItem('moodLogs', JSON.stringify(filtered));
            setLogs(filtered);
          },
        },
      ]
    );

  const editLog = item =>
    navigation.navigate('Mood Log', {
      editingId:   item.id,
      initialMood: item.mood,
    });

  const renderItem = ({item}) => (
    <View style={[styles.logItem, {backgroundColor: colors.card}]}>
      <View style={styles.logText}>
        <Text style={[styles.moodText, {color: colors.text}]}>{item.mood}</Text>
        <Text style={[styles.dateText, {color: colors.text}]}>
          {new Date(item.id).toLocaleString()}
        </Text>
      </View>
      {editMode && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => editLog(item)} style={styles.actionBtn}>
            <Ionicons name="pencil-outline" size={20} color={colors.primary}/>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteLog(item.id)} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={20} color={colors.notification}/>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      data={logs}
      keyExtractor={item => item.id.toString()}
      renderItem={renderItem}
      contentContainerStyle={[styles.container, {backgroundColor: colors.background}]}
      ListEmptyComponent={
        <Text style={[styles.emptyText, {color: colors.text}]}>
          No mood logs yet.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  headerButton: 
  { 
    marginRight: 16 
  },

  container: 
  { 
    flexGrow: 1, 
    padding: 16 
  },

  logItem: 
  {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 1},
    shadowRadius: 2
  },

  logText: 
  { 
    flex: 1
  },

  moodText: 
  { 
    fontSize: 18, 
    fontWeight: '500' 
  },

  dateText: 
  { 
    fontSize: 12, 
    marginTop: 4 
  },

  actions: 
  { 
    flexDirection: 'row' 
  },

  actionBtn: 
  { 
    marginLeft: 12 
  },

  emptyText: 
  { 
    textAlign: 'center', 
    marginTop: 50, 
    fontSize: 16 
  },
});
