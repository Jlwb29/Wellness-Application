import React, {useState, useEffect, useLayoutEffect} from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,KeyboardAvoidingView,Platform,Alert,FlatList} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '@react-navigation/native';
import {DrawerToggleButton} from '@react-navigation/drawer';

export default function JournalScreen({navigation}) 
{
  const {colors} = useTheme();
  const [text, setText] = useState('');
  const [entries, setEntries] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem('journalEntries');
      if (raw) setEntries(JSON.parse(raw));
    })();
  }, []);

  const persistEntries = async (newEntries) => {
    await AsyncStorage.setItem('journalEntries', JSON.stringify(newEntries));
    setEntries(newEntries);
  };

  const saveEntry = async () => {
    const trimmed = text.trim();
    if (!trimmed) 
    {
      Alert.alert('Empty', 'Please write something before saving.');
      return;
    }

    let updated;

    if (editingId !== null) 
    {
      updated = entries.map((e) => {
        if (e.id === editingId) 
        {
          return {...e, text: trimmed, date: new Date().toLocaleString()};
        }
        return e;
      });
      setEditingId(null);
    } 
    else 
    {
      updated = [
        {id: Date.now().toString(), text: trimmed, date: new Date().toLocaleString()},
        ...entries,
      ];
    }

    await persistEntries(updated);
    setText('');
  };

  const onEdit = (entry) => {
    setEditingId(entry.id);
    setText(entry.text);
  };

  const onDelete = (id) =>
    Alert.alert('Delete Entry', 'Confirm delete this entry', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const filtered = entries.filter((e) => e.id !== id);
          await persistEntries(filtered);
          if (editingId === id) 
          {
            setEditingId(null);
            setText('');
          }
        },
      },
    ]);

  useLayoutEffect(() => {
    let iconName;
    if (editMode) 
    {
      iconName = 'close-outline';
    } 
    else 
    {
      iconName = 'create-outline';
    }

    navigation.setOptions({
      headerLeft: () => <DrawerToggleButton tintColor={colors.text} />,
      headerRight: () => (
        <TouchableOpacity onPress={() => setEditMode((m) => !m)} style={{marginRight: 16}}>
          <Ionicons name={iconName} size={24} color={colors.text} />
        </TouchableOpacity>
      ),
      title: 'Journal',
      headerStyle: {backgroundColor: colors.card},
      headerTintColor: colors.text,
    });
  }, [navigation, editMode, colors.text, colors.card]);

  const renderItem = ({item}) => (
    <View style={[styles.entry, {backgroundColor: colors.card}]}>
      <View style={styles.entryHeader}>
        <Text style={[styles.entryDate, {color: colors.text}]}>{item.date}</Text>
        {editMode && (
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => onEdit(item)}>
              <Ionicons name="pencil-outline" size={20} color={colors.primary}/>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete(item.id)} style={{marginLeft: 12}}>
              <Ionicons name="trash-outline" size={20} color={colors.notification}/>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <Text style={[styles.entryText, {color: colors.text}]}>{item.text}</Text>
    </View>
  );

  let headerTitle = 'Journal / Gratitude';
  if (editingId !== null) 
  {
    headerTitle = 'Edit Entry';
  }

  let buttonLabel = 'Save Entry';
  if (editingId !== null)
  {
    buttonLabel = 'Save Changes';
  }

  let keyboardBehavior;
  if (Platform.OS === 'ios') 
  {
    keyboardBehavior = 'padding';
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: colors.background}]}
      behavior={keyboardBehavior}
    >
      <Text style={[styles.title, {color: colors.text}]}>{headerTitle}</Text>

      <TextInput
        style={[
          styles.input,
          {color: colors.text, borderColor: colors.border, backgroundColor: colors.card},
        ]}
        placeholder="Write a thought or something you are grateful for…"
        placeholderTextColor={colors.text + '80'}
        value={text}
        onChangeText={setText}
        multiline
      />

      <TouchableOpacity style={[styles.button, {backgroundColor: colors.primary}]} onPress={saveEntry}>
        <Text style={[styles.buttonText, {color: colors.background}]}>{buttonLabel}</Text>
      </TouchableOpacity>

      <FlatList
        style={styles.list}
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={[styles.empty, {color: colors.text}]}>No entries yet.</Text>}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: 
  { 
    flex: 1, padding: 16 
  },

  title: 
  { 
    fontSize: 24, 
    fontWeight: '600', 
    marginBottom: 12, 
    alignSelf: 'center' 
  },

  input: 
  {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 12,
  },

  button: 
  {
    paddingVertical: 14, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginBottom: 24 
  },

  buttonText: 
  { 
    fontSize: 16, 
    fontWeight: '500' 
  },

  list: 
  { 
    flex: 1 
  },

  entry: 
  { 
    marginBottom: 16, 
    padding: 12, 
    borderRadius: 8 
  },

  entryHeader: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },

  entryDate: 
  { 
    fontSize: 12 
  },

  actions: 
  { 
    flexDirection: 'row' 
  },

  entryText: 
  { 
    fontSize: 16, 
    marginTop: 4 
  },

  empty: 
  { 
    textAlign: 'center', 
    marginTop: 32
  },
});
