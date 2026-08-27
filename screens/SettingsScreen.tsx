import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

interface Props { navigation: any; }

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const [cookies, setCookies] = useState('');
  const [apiUrl, setApiUrl] = useState('http://10.0.2.2:3000');

  useEffect(() => {
    (async () => {
      try {
        const storedUrl = await getApiBaseUrl();
        setApiUrl(storedUrl);
        const storedCookies = await AsyncStorage.getItem('yt_cookies');
        if (storedCookies) setCookies(storedCookies);
      } catch {}
    })();
  }, []);

  const saveCookies = async () => {
    try {
      await AsyncStorage.setItem('yt_cookies', cookies);
      Alert.alert('Muvaffaqiyatli', 'Cookie lari saqlandi!');
    } catch (e: any) {
      Alert.alert('Xatolik', e.message);
    }
  };

  const clearCookies = () => {
    Alert.alert('Tasdiqlash', 'Cookie larni to\'lqoqmoqchimisiz?', [
      { text: 'Bekor', style: 'cancel' },
      { text: 'Tozalash', style: 'destructive', onPress: async () => { 
        setCookies(''); 
        await AsyncStorage.removeItem('yt_cookies');
        Alert.alert('OK', 'Tozalandi'); 
      }},
    ]);
  };

  const saveApiUrl = async () => {
    try {
      const normalized = apiUrl.trim().replace(/\/$/, '');
      if (!normalized.startsWith('http')) {
        Alert.alert('Xatolik', 'URL http:// yoki https:// bilan boshlanishi kerak');
        return;
      }
      await setApiBaseUrl(normalized);
      Alert.alert('OK', `URL saqlandi: ${normalized}`);
    } catch (e: any) {
      Alert.alert('Xatolik', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.wrap} edges={['top']}>
      <View style={styles.hdr}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Sozlamalar</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* API */}
        <View style={styles.sec}>
          <Text style={styles.secT}>⚙️ API Sozlamalari</Text>
          <Text style={styles.label}>Server URL</Text>
          <TextInput
            style={styles.input}
            value={apiUrl}
            onChangeText={setApiUrl}
            placeholder="http://server.com"
            placeholderTextColor="#64748b"
            autoCapitalize="none"
            keyboardType="url"
          />
          <TouchableOpacity style={styles.saveBtn} onPress={saveApiUrl}>
            <Text style={styles.saveBtnTxt}>💾 Saqlash</Text>
          </TouchableOpacity>
          <View style={styles.info}>
            <Text style={styles.infoTxt}>ℹ️ Fizik qurilma: 192.168.1.109:3000 | Emulator: 10.0.2.2:3000</Text>
          </View>
        </View>

        {/* Cookies */}
        <View style={styles.sec}>
          <Text style={styles.secT}>🍪 YouTube Cookie lari</Text>
          <View style={styles.info}>
            <Text style={styles.infoTxt}>⚠️ To'liq MP3 yuklash uchun kerak</Text>
          </View>

          <View style={styles.steps}>
            <Text style={styles.step}>1. Browser da YouTube ga kiring</Text>
            <Text style={styles.step}>2. F12 → Application → Cookies</Text>
            <Text style={styles.step}>3. EditThisCookie extensionidan foydalaning</Text>
            <Text style={styles.step}>4. Cookie larni nusxalab quyiga joylashtiring</Text>
          </View>

          <TextInput
            style={[styles.input, styles.cookiesInput]}
            value={cookies}
            onChangeText={setCookies}
            placeholder="Cookie lar..."
            placeholderTextColor="#64748b"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          <View style={styles.rowBtns}>
            <TouchableOpacity style={[styles.actBtn, styles.primary]} onPress={saveCookies}>
              <Text style={styles.actBtnTxt}>✓ Saqlash</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actBtn, styles.danger]} onPress={clearCookies}>
              <Text style={styles.actBtnTxt}>🗑 Tozalash</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About */}
        <View style={styles.sec}>
          <Text style={styles.secT}>ℹ️ Dastur haqida</Text>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutL}>Versiya</Text>
            <Text style={styles.aboutV}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutL}>Platforma</Text>
            <Text style={styles.aboutV}>React Native / Expo</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutL}>Backend</Text>
            <Text style={styles.aboutV}>Next.js API</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0f172a' },
  hdr: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
  backTxt: { fontSize: 20, color: '#f8fafc' },
  title: { fontSize: 19, fontWeight: '600', color: '#f8fafc', marginLeft: 11 },
  scroll: { padding: 16, paddingBottom: 40 },
  sec: { backgroundColor: '#1e293b', borderRadius: 14, padding: 15, marginBottom: 14 },
  secT: { fontSize: 16, fontWeight: '600', color: '#f8fafc', marginBottom: 12 },
  label: { fontSize: 12.5, color: '#94a3b8', marginBottom: 7 },
  input: { backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11, color: '#f8fafc', fontSize: 14.5 },
  cookiesInput: { minHeight: 100, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12 },
  saveBtn: { alignSelf: 'flex-start', backgroundColor: '#3b82f6', paddingHorizontal: 15, paddingVertical: 9, borderRadius: 9, marginTop: 10 },
  saveBtnTxt: { color: '#fff', fontSize: 13.5, fontWeight: '500' },
  info: { backgroundColor: '#1e3a5f', padding: 10, borderRadius: 8, marginTop: 10 },
  infoTxt: { color: '#93c5fd', fontSize: 12.5, lineHeight: 17 },
  steps: { backgroundColor: '#0f172a', borderRadius: 9, padding: 12, marginTop: 10 },
  step: { color: '#94a3b8', fontSize: 12.5, lineHeight: 19, paddingLeft: 6 },
  rowBtns: { flexDirection: 'row', gap: 9, marginTop: 14 },
  actBtn: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  primary: { backgroundColor: '#3b82f6' },
  danger: { backgroundColor: '#dc2626' },
  actBtnTxt: { color: '#fff', fontSize: 13.5, fontWeight: '600' },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#334155' },
  aboutL: { color: '#94a3b8', fontSize: 13.5 },
  aboutV: { color: '#f8fafc', fontSize: 13.5, fontWeight: '500' },
});

export default SettingsScreen;
