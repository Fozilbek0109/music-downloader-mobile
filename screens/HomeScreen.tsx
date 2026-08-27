import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Song, SongInput } from '../types';
import { searchArtistSongs } from '../services/api';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [artistName, setArtistName] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const handleSearch = useCallback(async () => {
    if (!artistName.trim()) {
      Alert.alert('Xatolik', 'Iltimos, artist nomini kiriting');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await searchArtistSongs(artistName.trim());
      setSongs(response.songs || []);
      setSelectedIds(new Set());
      
      if (!response.songs?.length) {
        setError('Hech qanday qo\'shiq topilmadi');
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || err.message;
      if (err.code === 'ERR_NETWORK' || msg?.includes('Network Error')) {
        setError('Serverga ulanib bo\'lmadi. Backend ishga tushganini va Sozlamalarda API URL to\'g\'riligini tekshiring (10.0.2.2:3000 emulator, 192.168.1.109:3000 fizik qurilma)');
      } else {
        setError(msg || 'Qidirishda xatolik yuz berdi');
      }
    } finally {
      setLoading(false);
    }
  }, [artistName]);

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(songs.map(s => s.trackId)));
  const deselectAll = () => setSelectedIds(new Set());

  const handleDownload = () => {
    if (!selectedIds.size) {
      Alert.alert('Xatolik', 'Kamida bitta qo\'shiq tanlang');
      return;
    }

    const selected: SongInput[] = songs
      .filter(s => selectedIds.has(s.trackId))
      .map(s => ({ name: s.trackName, artist: s.artistName, durationMs: s.durationMs }));

    navigation.navigate('Download', { artistName, songs: selected });
  };

  const renderSong = ({ item }: { item: Song }) => {
    const selected = selectedIds.has(item.trackId);
    return (
      <TouchableOpacity
        style={[styles.songItem, selected && styles.songItemSelected]}
        onPress={() => toggleSelection(item.trackId)}
        activeOpacity={0.7}
      >
        <View style={styles.artworkWrapper}>
          {item.artworkUrl100 ? (
            <Image
              source={{ uri: item.artworkUrl100.replace('100x100', '300x300') }}
              style={styles.artwork}
            />
          ) : (
            <View style={styles.artworkPlaceholder}>
              <Text style={styles.artworkIcon}>🎵</Text>
            </View>
          )}
          <View style={[styles.checkBadge, selected && styles.checkBadgeSelected]}>
            <Text style={styles.checkText}>{selected ? '✓' : ''}</Text>
          </View>
        </View>

        <View style={styles.songInfo}>
          <Text style={styles.songName} numberOfLines={1}>{item.trackName}</Text>
          <Text style={styles.albumText} numberOfLines={1}>
            {item.collectionName || item.artistName}
          </Text>
          {item.durationMs != null && (
            <Text style={styles.durationText}>
              {Math.floor(item.durationMs / 60000)}:
              {String(Math.floor((item.durationMs % 60000) / 1000)).padStart(2, '0')}
            </Text>
          )}
        </View>

        <View style={[styles.radio, selected && styles.radioSelected]}>
          <View style={[styles.radioInner, selected && styles.radioInnerSelected]} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🎵 Music Downloader</Text>
        <Text style={styles.subtitle}>Artist qo'shiqlarini ZIP da yuklang</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Artist nomi..."
          placeholderTextColor="#64748b"
          value={artistName}
          onChangeText={setArtistName}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={styles.searchBtn}
          onPress={handleSearch}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.searchBtnText}>🔍</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Error */}
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      ) : null}

      {/* Actions */}
      {songs.length > 0 && (
        <View style={styles.actionsRow}>
          <Text style={styles.countText}>
            {selectedIds.size}/{songs.length} tanlandi
          </Text>
          <TouchableOpacity onPress={selectAll} style={styles.miniBtn}>
            <Text style={styles.miniBtnText}>Barchasi</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={deselectAll} style={styles.miniBtn}>
            <Text style={styles.miniBtnText}>Tozalash</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* List or Empty */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Qidirilmoqda...</Text>
        </View>
      ) : songs.length > 0 ? (
        <FlatList
          data={songs}
          keyExtractor={(item) => String(item.trackId)}
          renderItem={renderSong}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : !error ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>Qo'shiqlarni qiding</Text>
          <Text style={styles.emptySub}>
            Artist nomini kiriting va uning barcha qo'shiqlarini toping
          </Text>
        </View>
      ) : null}

      {/* Download FAB */}
      {selectedIds.size > 0 && (
        <View style={styles.fabBar}>
          <TouchableOpacity style={styles.fab} onPress={handleDownload} activeOpacity={0.9}>
            <Text style={styles.fabText}>⬇️ {selectedIds.size} ta yuklash (ZIP)</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Settings */}
      <TouchableOpacity
        style={styles.settingsBtn}
        onPress={() => navigation.navigate('Settings')}
        activeOpacity={0.7}
      >
        <Text style={styles.settingsIcon}>⚙️</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: '#f8fafc',
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchBtn: {
    width: 50,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {
    fontSize: 18,
  },
  errorBox: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 10,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  countText: {
    flex: 1,
    color: '#94a3b8',
    fontSize: 13,
  },
  miniBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  miniBtnText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 15,
    marginTop: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 11,
    marginBottom: 9,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  songItemSelected: {
    borderColor: '#3b82f6',
    backgroundColor: '#172e4d',
  },
  artworkWrapper: {
    position: 'relative',
  },
  artwork: {
    width: 54,
    height: 54,
    borderRadius: 10,
  },
  artworkPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  artworkIcon: {
    fontSize: 22,
  },
  checkBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#475569',
    borderWidth: 2,
    borderColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBadgeSelected: {
    backgroundColor: '#22c55e',
  },
  checkText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  songInfo: {
    flex: 1,
    marginLeft: 11,
  },
  songName: {
    color: '#f8fafc',
    fontSize: 14.5,
    fontWeight: '500',
    marginBottom: 2,
  },
  albumText: {
    color: '#94a3b8',
    fontSize: 12.5,
    marginBottom: 2,
  },
  durationText: {
    color: '#64748b',
    fontSize: 11.5,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#64748b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  radioInnerSelected: {
    backgroundColor: '#3b82f6',
  },
  emptyIcon: {
    fontSize: 60,
  },
  emptyTitle: {
    color: '#f8fafc',
    fontSize: 19,
    fontWeight: '600',
    marginTop: 14,
  },
  emptySub: {
    color: '#64748b',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 30,
  },
  fabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 28,
  },
  fab: {
    backgroundColor: '#3b82f6',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  fabText: {
    color: '#fff',
    fontSize: 15.5,
    fontWeight: '600',
  },
  settingsBtn: {
    position: 'absolute',
    top: 52,
    right: 18,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 18,
  },
});

export default HomeScreen;
