import React, {useEffect, useState, useCallback, useContext} from 'react';
import {View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView,Alert, KeyboardAvoidingView, Platform, Modal,Switch} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTheme} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {ThemeContext} from '../theme-context';

const STORAGE_KEY  = 'profile';
const CHECKIN_KEY  = 'totalCheckins';
const STREAK_KEY   = 'loginStreak';

function getInitials(fullName) 
{
  if (!fullName || typeof fullName !== 'string') return '';
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return parts[0][0].toUpperCase() + parts[parts.length - 1][0].toUpperCase();
}

export default function ProfileScreen() 
{
  const {colors} = useTheme();
  const {isDark, toggleTheme} = useContext(ThemeContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [totalCheckins, setTotalCheckins] = useState(0);
  const [loginStreak, setLoginStreak] = useState(0);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confPw, setConfPw] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [biometricLock, setBiometricLock] = useState(false);
  const [useSystemTheme, setUseSystemTheme] = useState(false);
  const [openAccount, setOpenAccount] = useState(true);
  const [openAppearance, setOpenAppearance] = useState(true);
  const [openNotifications, setOpenNotifications] = useState(true);
  const [openPrivacy, setOpenPrivacy] = useState(false);
  const [openData, setOpenData] = useState(false);
  const [openHelp, setOpenHelp] = useState(false);

  useEffect(() => {
    (async () => {
      try 
      {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) 
        {
          const p = JSON.parse(raw);
          setName(p.name || '');
          setEmail(p.email || '');
          setBirthday(p.birthday || '');
          setBio(p.bio || '');
        }
        const checkinVal = await AsyncStorage.getItem(CHECKIN_KEY);
        const streakVal  = await AsyncStorage.getItem(STREAK_KEY);
        setTotalCheckins(Number(checkinVal) || 0);
        setLoginStreak(Number(streakVal) || 0);
      } 
      catch (e) 
      {
        console.warn('Load profile/stats failed:', e);
      }
    })();
  }, []);

  const onSaveProfile = useCallback(async () => {
    setSaving(true);
    try 
    {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        birthday: birthday.trim(),
        bio: bio.trim(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      Alert.alert('Saved', 'Your profile has been updated.');
      setProfileModalVisible(false);
    } 
    catch (e) 
    {
      Alert.alert('Error', 'Could not save your profile.');
    } 
    finally 
    {
      setSaving(false);
    }
  }, [name, email, birthday, bio]);

  const onCancelProfile = useCallback(async () => {
    try 
    {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) 
      {
        const p = JSON.parse(raw);
        setName(p.name || '');
        setEmail(p.email || '');
        setBirthday(p.birthday || '');
        setBio(p.bio || '');
      }
    } 
    catch {}
    setProfileModalVisible(false);
  }, []);

  const onSubmitPassword = useCallback(() => {
    const minLen = 6;
    if (newPw.length < minLen) 
    {
      Alert.alert('Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (newPw !== confPw) 
    {
      Alert.alert('Mismatch', 'New password and confirmation do not match.');
      return;
    }
    setPasswordModalVisible(false);
    setCurPw('');
    setNewPw('');
    setConfPw('');
    setShowCur(false);
    setShowNew(false);
    setShowConf(false);
    Alert.alert('Success', 'Your password has been updated (demo).');
  }, [curPw, newPw, confPw]);

  const onCancelPassword = useCallback(() => {
    setPasswordModalVisible(false);
    setCurPw('');
    setNewPw('');
    setConfPw('');
    setShowCur(false);
    setShowNew(false);
    setShowConf(false);
  }, []);

  let kbBehavior;
  if (Platform.OS === 'ios') {
    kbBehavior = 'padding';
  }

  const avatarText = getInitials(name);

  let platformLabel = 'Unknown';
  if (Platform.OS === 'ios') {
    platformLabel = 'iOS';
  } else if (Platform.OS === 'android') {
    platformLabel = 'Android';
  }

  let eyeCur = 'eye-off-outline';
  if (showCur) eyeCur = 'eye-outline';
  let eyeNew = 'eye-off-outline';
  if (showNew) eyeNew = 'eye-outline';
  let eyeConf = 'eye-off-outline';
  if (showConf) eyeConf = 'eye-outline';

  let darkThumb = '#fff';
  if (isDark) darkThumb = colors.card;

  let pushThumb = '#fff';
  if (pushEnabled) pushThumb = colors.card;

  let bioThumb = '#fff';
  if (biometricLock) bioThumb = colors.card;

  let saveLabel = 'Save';
  if (saving) saveLabel = 'Saving…';

  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: colors.background}]} behavior={kbBehavior}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={[styles.avatar, {backgroundColor: colors.card, borderColor: colors.border}]}>
            <Text style={[styles.avatarText, {color: colors.primary}]}>{avatarText}</Text>
          </View>
          <View style={styles.headerRow}>
            <Text style={[styles.title, {color: colors.text}]}>{name || 'Your Profile'}</Text>
            <TouchableOpacity onPress={() => setProfileModalVisible(true)} style={styles.iconBtn}>
              <Ionicons name="pencil" size={20} color={colors.primary}/>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, {backgroundColor: colors.card}]}>
            <Text style={[styles.statNumber, {color: colors.primary}]}>{totalCheckins}</Text>
            <Text style={[styles.statLabel, {color: colors.text}]}>Total Check-ins</Text>
          </View>
          <View style={[styles.statCard, {backgroundColor: colors.card}]}>
            <Text style={[styles.statNumber, {color: colors.primary}]}>{loginStreak}</Text>
            <Text style={[styles.statLabel, {color: colors.text}]}>Login Streak</Text>
          </View>
        </View>

        <SectionHeader
          title="Appearance"
          open={openAppearance}
          onToggle={() => setOpenAppearance(!openAppearance)}
          colors={colors}
        />
        {openAppearance && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="moon-outline"
              label="Dark Mode"
              right={
                <Switch
                  value={isDark}
                  onValueChange={() => {
                    if (useSystemTheme) 
                    {
                      Alert.alert('Theme', 'Turn off "Use System Theme" first.');
                      return;
                    }
                    toggleTheme();
                  }}
                  trackColor={{false: colors.border, true: colors.primary}}
                  thumbColor={darkThumb}
                />
              }
            />
            <Row
              colors={colors}
              icon="globe-outline"
              label="Language"
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
          </View>
        )}

        <SectionHeader
          title="Account"
          open={openAccount}
          onToggle={() => setOpenAccount(!openAccount)}
          colors={colors}
        />
        {openAccount && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="person-circle-outline"
              label="Edit Profile"
              onPress={() => setProfileModalVisible(true)}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
            <Row
              colors={colors}
              icon="key-outline"
              label="Change Password"
              onPress={() => setPasswordModalVisible(true)}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
            <Row
              colors={colors}
              icon="phone-portrait-outline"
              label={'Platform: ' + platformLabel}
              right={<Ionicons name="information-circle-outline" size={18} color={colors.text}/>}
            />
          </View>
        )}

        <SectionHeader
          title="Notifications"
          open={openNotifications}
          onToggle={() => setOpenNotifications(!openNotifications)}
          colors={colors}
        />
        {openNotifications && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="notifications-outline"
              label="Push Notifications"
              right={
                <Switch
                  value={pushEnabled}
                  onValueChange={setPushEnabled}
                  trackColor={{false: colors.border, true: colors.primary}}
                  thumbColor={pushThumb}
                />
              }
            />
          </View>
        )}

        <SectionHeader
          title="Privacy & Security"
          open={openPrivacy}
          onToggle={() => setOpenPrivacy(!openPrivacy)}
          colors={colors}
        />
        {openPrivacy && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="shield-checkmark-outline"
              label="Biometric Lock"
              right={
                <Switch
                  value={biometricLock}
                  onValueChange={setBiometricLock}
                  trackColor={{false: colors.border, true: colors.primary}}
                  thumbColor={bioThumb}
                />
              }
            />
          </View>
        )}
        
        <SectionHeader
          title="Data & Storage"
          open={openData}
          onToggle={() => setOpenData(!openData)}
          colors={colors}
        />
        {openData && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="cloud-download-outline"
              label="Export Data"
              onPress={() => Alert.alert('Export', 'Export started.')}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
            <Row
              colors={colors}
              icon="trash-outline"
              label="Clear Cache"
              onPress={() => Alert.alert('Storage', 'Cache cleared.')}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
          </View>
        )}
        
        <SectionHeader
          title="Help & About"
          open={openHelp}
          onToggle={() => setOpenHelp(!openHelp)}
          colors={colors}
        />
        {openHelp && (
          <View style={styles.sectionBody}>
            <Row
              colors={colors}
              icon="help-circle-outline"
              label="FAQ"
              onPress={() => Alert.alert('FAQ', 'Open FAQ')}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
            <Row
              colors={colors}
              icon="mail-outline"
              label="Contact Support"
              onPress={() => Alert.alert('Support', 'Opening contact form.')}
              right={<Ionicons name="chevron-forward" size={18} color={colors.text}/>}
            />
            <Row
              colors={colors}
              icon="information-circle-outline"
              label="Version 1.0.0"
              right={<View/>}
            />
          </View>
        )}
      </ScrollView>

      <Modal
        visible={profileModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.card}]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, {color: colors.text}]}>Edit Profile</Text>
              <TouchableOpacity onPress={onCancelProfile} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Ionicons name="close" size={22} color={colors.text}/>
              </TouchableOpacity>
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor={colors.text + '66'}
              style={[styles.input, {color: colors.text, borderColor: colors.border}]}
              autoCapitalize="words"
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={colors.text + '66'}
              style={[styles.input, {color: colors.text, borderColor: colors.border}]}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              value={birthday}
              onChangeText={setBirthday}
              placeholder="Birthday (YYYY-MM-DD)"
              placeholderTextColor={colors.text + '66'}
              style={[styles.input, {color: colors.text, borderColor: colors.border}]}
              autoCapitalize="none"
            />
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Bio"
              placeholderTextColor={colors.text + '66'}
              style={[styles.inputMultiline, {color: colors.text, borderColor: colors.border}]}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={onCancelProfile} style={[styles.button, {borderColor: colors.border}]}>
                <Text style={{color: colors.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSaveProfile} style={[styles.button, {backgroundColor: colors.primary}]}>
                <Text style={{color: colors.background }}>{saveLabel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={passwordModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={onCancelPassword}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.card}]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, {color: colors.text}]}>Change Password</Text>
              <TouchableOpacity onPress={onCancelPassword} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Ionicons name="close" size={22} color={colors.text}/>
              </TouchableOpacity>
            </View>

            <View style={styles.passRow}>
              <TextInput
                value={curPw}
                onChangeText={setCurPw}
                placeholder="Current password"
                placeholderTextColor={colors.text + '66'}
                secureTextEntry={!showCur}
                style={[styles.inputFlex, {color: colors.text, borderColor: colors.border}]}
              />
              <TouchableOpacity onPress={() => setShowCur(!showCur)} style={styles.eyeBtn}>
                <Ionicons name={eyeCur} size={20} color={colors.text}/>
              </TouchableOpacity>
            </View>

            <View style={styles.passRow}>
              <TextInput
                value={newPw}
                onChangeText={setNewPw}
                placeholder="New password"
                placeholderTextColor={colors.text + '66'}
                secureTextEntry={!showNew}
                style={[styles.inputFlex, {color: colors.text, borderColor: colors.border}]}
              />
              <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
                <Ionicons name={eyeNew} size={20} color={colors.text}/>
              </TouchableOpacity>
            </View>

            <View style={styles.passRow}>
              <TextInput
                value={confPw}
                onChangeText={setConfPw}
                placeholder="Confirm new password"
                placeholderTextColor={colors.text + '66'}
                secureTextEntry={!showConf}
                style={[styles.inputFlex, {color: colors.text, borderColor: colors.border}]}
              />
              <TouchableOpacity onPress={() => setShowConf(!showConf)} style={styles.eyeBtn}>
                <Ionicons name={eyeConf} size={20} color={colors.text}/>
              </TouchableOpacity>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={onCancelPassword} style={[styles.button, {borderColor: colors.border}]}>
                <Text style={{color: colors.text}}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSubmitPassword} style={[styles.button, {backgroundColor: colors.primary}]}>
                <Text style={{color: colors.background}}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function SectionHeader({title, open, onToggle, colors}) 
{
  let chevronName = 'chevron-down';
  if (open) chevronName = 'chevron-up';

  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.8}
      style={[styles.sectionHeader, {borderColor: colors.border}]}
    >
      <Text style={[styles.sectionHeaderText, {color: colors.text}]}>{title}</Text>
      <Ionicons
        name={chevronName}
        size={18}
        color={colors.text}
      />
    </TouchableOpacity>
  );
}

function Row({colors, icon, label, onPress, right}) 
{
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.row, {borderColor: colors.border}]}
    >
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={20} color={colors.text}/>
        <Text style={[styles.rowLabel, {color: colors.text}]}>{label}</Text>
      </View>
      {right}
    </TouchableOpacity>
  );
}

const AVATAR_SIZE = 96;

const styles = StyleSheet.create({
  flex: 
  { 
    flex: 1 
  },

  container: 
  { 
    padding: 16 
  },

  header: 
  { 
    alignItems: 'center',
     marginBottom: 12 
    },

  headerRow: 
  { 
    flexDirection: 'column', 
    alignItems: 'center',
    gap: 8, marginTop: 4 
  },
 
  iconBtn: 
  { 
    padding: 6, 
    borderRadius: 8 
  },

  avatar: 
  {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 10,
  },

  avatarText: 
  { 
    fontSize: 36, 
    fontWeight: '800' 
  },
 
  title: 
  { 
    fontSize: 22, 
    fontWeight: '700' 
  },

  statsRow: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginVertical: 16, 
    gap: 12 
  },

  statCard: 
  { 
    flex: 1, 
    borderRadius: 10, 
    padding: 16, 
    alignItems: 'center' 
  },
  
  statNumber: 
  { 
    fontSize: 24, 
    fontWeight: 'bold' 
  },
  
  statLabel: 
  { 
    fontSize: 14, 
    marginTop: 4 
  },

  sectionHeader: 
  {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionHeaderText:
  { 
    fontSize: 16, 
    fontWeight: '700' 
  },

  sectionBody: 
  { 
    marginTop: 8, 
    marginBottom: 16 
  },

  row: 
  {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },

  rowLeft: 
  { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10, 
    flex: 1 
  },
  
  rowLabel: 
  { 
    fontSize: 15 
  },

  modalOverlay: 
  {
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', padding: 16,
  },

  modalContent: 
  { 
    borderRadius: 10, 
    padding: 20 
  },
  
  modalHeader: 
  { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  
  modalTitle: 
  { 
    fontSize: 18, 
    fontWeight: 'bold' 
  },

  input: 
  {
    borderWidth: 1, 
    borderRadius: 8,
    paddingHorizontal: 12, 
    paddingVertical: 10,
    marginBottom: 10, 
    fontSize: 16,
  },

  inputMultiline: 
  {
    borderWidth: 1, 
    borderRadius: 8,
    paddingHorizontal: 12, 
    paddingVertical: 10,
    minHeight: 80, 
    fontSize: 16, 
    marginBottom: 10,
  },

  modalActions: 
  {
    flexDirection: 'row', 
    justifyContent: 'space-between',
    gap: 12, 
    marginTop: 10,
  },

  button: 
  {
    flex: 1, 
    paddingVertical: 12, 
    borderRadius: 8,
    alignItems: 'center', 
    borderWidth: 1,
  },

  passRow: 
  {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  inputFlex: 
  {
    flex: 1,
    borderWidth: 1, 
    borderRadius: 8,
    paddingHorizontal: 12, 
    paddingVertical: 10,
    fontSize: 16,
  },

  eyeBtn: 
  { 
    marginLeft: 10, 
    padding: 8 
  },
});
