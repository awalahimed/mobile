import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'expo-router';
import { Bookmark, MapPin, ChevronRight, Trash2 } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBookmarks } from '@/hooks/use-bookmarks';
import type { Id } from '@/convex/_generated/dataModel';

export default function BookmarksScreen() {
  const router = useRouter();
  const { bookmarks, toggle } = useBookmarks();
  const universities = useQuery(api.universities.list, {});

  const saved = universities?.filter(u => bookmarks.includes(u._id)) ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <View style={styles.topBar}>
        <Bookmark size={20} color={Colors.primary} fill={Colors.primary} />
        <Text style={styles.pageTitle}>Saved Universities</Text>
        {saved.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{saved.length}</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {saved.length === 0 ? (
          <View style={styles.emptyBox}>
            <Bookmark size={52} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No saved universities</Text>
            <Text style={styles.emptySubtitle}>
              Tap the bookmark icon on any university to save it here
            </Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <Text style={styles.browseBtnText}>Browse Universities</Text>
            </TouchableOpacity>
          </View>
        ) : (
          saved.map(u => (
            <TouchableOpacity
              key={u._id}
              style={styles.card}
              onPress={() => router.push(`/university/${u._id}`)}
            >
              {u.imageUrl ? (
                <Image source={{ uri: u.imageUrl }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbPlaceholder]}>
                  <Text style={{ fontSize: 24 }}>🏛️</Text>
                </View>
              )}
              <View style={styles.cardBody}>
                <Text style={styles.uniName} numberOfLines={1}>{u.name}</Text>
                <View style={styles.locationRow}>
                  <MapPin size={12} color={Colors.textMuted} />
                  <Text style={styles.locationText}>{u.location}</Text>
                </View>
                <View style={[styles.typeBadge, u.type === 'public' ? styles.badgeBlue : styles.badgeYellow]}>
                  <Text style={[styles.typeBadgeText, u.type === 'public' ? styles.badgeTextBlue : styles.badgeTextYellow]}>
                    {u.type}
                  </Text>
                </View>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => toggle(u._id as Id<'universities'>)}
                >
                  <Trash2 size={16} color={Colors.danger} />
                </TouchableOpacity>
                <ChevronRight size={18} color={Colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, flex: 1 },
  countBadge: {
    paddingHorizontal: 8, paddingVertical: 2,
    backgroundColor: Colors.primary, borderRadius: Radius.full,
  },
  countText: { fontSize: 12, color: '#fff', fontWeight: '700' },
  list: { flex: 1, paddingTop: Spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    padding: Spacing.md, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  thumb: { width: 56, height: 56, borderRadius: Radius.md, marginRight: Spacing.md },
  thumbPlaceholder: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { flex: 1, marginRight: Spacing.sm },
  uniName: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 6 },
  locationText: { fontSize: 12, color: Colors.textMuted },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  badgeBlue: { backgroundColor: Colors.primaryLight },
  badgeYellow: { backgroundColor: '#fef3c7' },
  typeBadgeText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  badgeTextBlue: { color: Colors.primary },
  badgeTextYellow: { color: '#92400e' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  removeBtn: {
    width: 34, height: 34, borderRadius: Radius.md,
    backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center',
  },
  emptyBox: { padding: 48, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  browseBtn: {
    marginTop: 8, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: Colors.primary, borderRadius: Radius.lg,
  },
  browseBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
