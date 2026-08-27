import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BatchJobItem, SongInput } from '../types';
import { startBatchDownload, getJobStatus } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';

interface Props {
  navigation: any;
  route: { params: { artistName: string; songs: SongInput[] } };
}

const DownloadScreen: React.FC<Props> = ({ route, navigation }) => {
  const { artistName, songs } = route.params;
  const [items, setItems] = useState<BatchJobItem[]>([]);
  const [phase, setPhase] = useState<'downloading' | 'done' | 'err'>('downloading');
  const [errMsg, setErrMsg] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    kickOff();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, []);

  const kickOff = async () => {
    try {
      if (pollRef.current) clearInterval(pollRef.current);
      setPhase('downloading');
      setErrMsg('');
      const cookies = (await AsyncStorage.getItem('yt_cookies')) || '';
      const res = await startBatchDownload(artistName, songs, cookies);
      setItems(res.items || []);
      if (res.status === 'completed') { setPhase('done'); return; }
      poll(res.jobId);
    } catch (e: any) {
      const msg = e.response?.data?.error || e.response?.data?.message || e.message;
      setErrMsg(msg || 'Boshlashda xatolik');
      setPhase('err');
    }
  };

  const poll = (id: string) => {
    pollRef.current = setInterval(async () => {
      try {
        const r = await getJobStatus(id);
        setItems(r.items || []);
        const allSet = r.items?.every(
          (i: BatchJobItem) => i.status === 'completed' || i.status === 'failed' || i.status === 'youtube_link'
        );
        if (allSet) {
          if (pollRef.current) clearInterval(pollRef.current);
          setPhase('done');
        }
      } catch {}
    }, 2000);
  };

  const iconFor = (s: BatchJobItem['status']) => {
    switch (s) {
      case 'pending': return '⏳';
      case 'searching': return '🔍';
      case 'downloading': return '⬇️';
      case 'packaging': return '📦';
      case 'completed': return '✅';
      case 'failed': return '❌';
      case 'youtube_link': return '▶️';
      default: return '•';
    }
  };

  const labelFor = (s: BatchJobItem['status']) => {
    switch (s) {
      case 'pending': return 'Kutilmoqda...';
      case 'searching': return 'Qidirilmoqda...';
      case 'downloading': return 'Yuklanmoqda...';
      case 'packaging': return 'ZIP tayyorlanmoqda...';
      case 'completed': return 'Tugadi ✓';
      case 'failed': return 'Xatolik ✗';
      case 'youtube_link': return 'YouTube link';
      default: return s;
    }
  };

  const pct = (i: BatchJobItem) => {
    if (i.status === 'completed') return 100;
    if (i.status === 'downloading' || i.status === 'packaging') return i.progress ?? 50;
    return 0;
  };

  const done = items.filter(i => i.status === 'completed').length;
  const fail = items.filter(i => i.status === 'failed').length;
  const link = items.filter(i => i.status === 'youtube_link').length;

  const share = () =>
    Share.share({ message: `🎵 ${artistName}: ✅ ${done} yuklandi ❌ ${fail} xatolik ▶️ ${link} link` });

  const renderItem = ({ item }: { item: BatchJobItem }) => (
    <View style={[styles.card, item.status === 'failed' && styles.cardFail]}>
      <View style={styles.cardTop}>
        <Text style={styles.icon}>{iconFor(item.status)}</Text>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.song.name}</Text>
          <Text style={styles.st}>{labelFor(item.status)}</Text>
        </View>
        {item.source && (
          <View style={[styles.badge, item.source === 'audius' ? styles.badgeA : styles.badgeY]}>
            <Text style={styles.badgeTxt}>{item.source === 'audius' ? 'Audius' : 'YT'}</Text>
          </View>
        )}
      </View>

      {(item.status === 'downloading' || item.status === 'packaging') && (
        <View style={styles.rowP}>
          <View style={styles.barBg}>
            <View style={[styles.barFg, { width: `${pct(item)}%` }]} />
          </View>
          <Text style={styles.pctTxt}>{pct(item)}%</Text>
        </View>
      )}

      {item.error ? <Text style={styles.errTxt}>{item.error}</Text> : null}

      {item.status === 'youtube_link' && item.savefromUrl ? (
        <TouchableOpacity style={styles.sfBtn} onPress={() => Linking.openURL(item.savefromUrl!)}>
          <Text style={styles.sfBtnTxt}>🌐 SaveFrom da yuklash</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.wrap} edges={['top']}>
      {/* Header */}
      <View style={styles.hdr}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.hdrT}>Yuklanmoqda...</Text>
          <Text style={styles.hdrS}>{artistName}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <Stat n={items.length} l="Jami" c="#f8fafc" />
        <Stat n={done} l="Yuklandi" c="#22c55e" />
        <Stat n={fail} l="Xatolik" c="#ef4444" />
        <Stat n={link} l="Link" c="#f59e0b" />
      </View>

      {/* List */}
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Done actions */}
      {phase === 'done' && (
        <View style={styles.bottom}>
          <TouchableOpacity style={styles.btnZip} onPress={() => Alert.alert('ZIP', 'ZIP fayli tayyor!')}>
            <Text style={styles.btnZipTxt}>📦 ZIP yuklash</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnShare} onPress={share}>
            <Text style={styles.btnShareTxt}>📤 Ulashish</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnNew} onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Home' }] })}>
            <Text style={styles.btnNewTxt}>➕ Yangi</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Error */}
      {phase === 'err' && (
        <View style={styles.errBox}>
          <Text style={styles.errIcon}>⚠️</Text>
          <Text style={styles.errTitle}>Yuklab olish xatoligi</Text>
          <Text style={styles.errMsg}>{errMsg || 'Noma\'lum xatolik'}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={kickOff}>
            <Text style={styles.retryTxt}>🔄 Qayta urinish</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const Stat = ({ n, l, c }: { n: number; l: string; c: string }) => (
  <View style={styles.stat}>
    <Text style={[styles.statN, { color: c }]}>{n}</Text>
    <Text style={styles.statL}>{l}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0f172a' },
  hdr: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center' },
  backTxt: { fontSize: 20, color: '#f8fafc' },
  hdrT: { fontSize: 17, fontWeight: '600', color: '#f8fafc', marginLeft: 10 },
  hdrS: { fontSize: 12.5, color: '#94a3b8', marginLeft: 10, marginTop: 2 },
  stats: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  stat: { flex: 1, alignItems: 'center' },
  statN: { fontSize: 21, fontWeight: 'bold' },
  statL: { fontSize: 11, color: '#64748b', marginTop: 2 },
  list: { padding: 15, paddingBottom: 130 },
  card: { backgroundColor: '#1e293b', borderRadius: 12, padding: 13, marginBottom: 9 },
  cardFail: { borderWidth: 1, borderColor: '#ef444433' },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  icon: { fontSize: 18, marginRight: 8 },
  info: { flex: 1 },
  name: { color: '#f8fafc', fontSize: 14.5, fontWeight: '500' },
  st: { color: '#94a3b8', fontSize: 12.5, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginLeft: 8 },
  badgeA: { backgroundColor: '#7c3aed33' },
  badgeY: { backgroundColor: '#ef444433' },
  badgeTxt: { fontSize: 10.5, fontWeight: '600' },
  rowP: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
  barBg: { flex: 1, height: 6, backgroundColor: '#334155', borderRadius: 3, overflow: 'hidden' },
  barFg: { height: '100%', backgroundColor: '#3b82f6', borderRadius: 3 },
  pctTxt: { color: '#94a3b8', fontSize: 12, width: 34, textAlign: 'right' },
  errTxt: { color: '#ef4444', fontSize: 11.5, marginTop: 7 },
  sfBtn: { alignSelf: 'flex-start', backgroundColor: '#dc2626', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, marginTop: 9 },
  sfBtnTxt: { color: '#fff', fontSize: 12.5, fontWeight: '500' },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: '#0f172a', borderTopWidth: 1, borderTopColor: '#1e293b', padding: 14, gap: 9, paddingBottom: 30 },
  btnZip: { flex: 2.5, backgroundColor: '#3b82f6', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  btnZipTxt: { color: '#fff', fontSize: 14.5, fontWeight: '600' },
  btnShare: { flex: 1.2, backgroundColor: '#22c55e', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  btnShareTxt: { color: '#fff', fontSize: 14, fontWeight: '600' },
  btnNew: { flex: 1, backgroundColor: '#8b5cf6', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  btnNewTxt: { color: '#fff', fontSize: 14, fontWeight: '600' },
  errBox: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 36 },
  errIcon: { fontSize: 48 },
  errTitle: { color: '#f8fafc', fontSize: 19, fontWeight: '600', marginTop: 14 },
  errMsg: { color: '#94a3b8', fontSize: 14, textAlign: 'center', marginTop: 8 },
  retryBtn: { backgroundColor: '#3b82f6', paddingHorizontal: 26, paddingVertical: 13, borderRadius: 12, marginTop: 22 },
  retryTxt: { color: '#fff', fontSize: 15.5, fontWeight: '600' },
});

export default DownloadScreen;
