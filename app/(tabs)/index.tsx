import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Image, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'expo-router';
import { Search, MapPin, ChevronRight, Star, TrendingUp, Bell } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const universities = useQuery(api.universities.list, {});
  const announcements = useQuery(api.announcements.list, { activeOnly: true });
  const stats = useQuery(api.universities.stats);

  const featured = universities?.filter(u => u.featured) ?? [];
  const recent = universities?.slice(0, 6) ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>🎓 UniGuide Ethiopia</Text>
            <Text style={styles.subtitle}>Find your perfect university</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn} onPress={() => router.push('/(tabs)/announcements')}>
            <Bell size={20} color={Colors.primary} />
            {(announcements?.length ?? 0) > 0 && <View style={styles.badge} />}
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/(tabs)/explore')}>
          <Search size={18} color={Colors.textMuted} />
          <Text style={styles.searchPlaceholder}>Search universities, departments...</Text>
        </TouchableOpacity>

        {/* Stats row */}
        {stats && (
          <View style={styles.statsRow}>
            {[
              { label: 'Universities', value: stats.universities },
              { label: 'Departments', value: stats.departments },
              { label: 'Reviews', value: stats.reviews },
            ].map(s => (
              <View key={s.label} style={styles.statBox}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Latest Announcement */}
        {announcements && announcements.length > 0 && (
          <TouchableOpacity
            style={styles.announcementBanner}
            onPress={() => router.push('/(tabs)/announcements')}
          >
            <View style={styles.annIcon}>
              <Bell size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.annTitle} numberOfLines={1}>{announcements[0].title}</Text>
              <Text style={styles.annContent} numberOfLines={1}>{announcements[0].content}</Text>
            </View>
            <ChevronRight size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        )}

        {/* Featured Universities */}
        {featured.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <TrendingUp size={16} color={Colors.primary} />
                <Text style={styles.sectionTitle}>Featured Universities</Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
              {featured.map(u => (
                <TouchableOpacity
                  key={u._id}
                  style={styles.featuredCard}
                  onPress={() => router.push(`/university/${u._id}`)}
                >
                  {u.imageUrl ? (
                    <Image source={{ uri: u.imageUrl }} style={styles.featuredImage} />
                  ) : (
                    <View style={[styles.featuredImage, styles.featuredImagePlaceholder]}>
                      <Text style={styles.featuredImageEmoji}>🏛️</Text>
                    </View>
                  )}
                  <View style={styles.featuredInfo}>
                    <Text style={styles.featuredName} numberOfLines={2}>{u.name}</Text>
                    <View style={styles.locationRow}>
                      <MapPin size={11} color={Colors.textMuted} />
                      <Text style={styles.locationText}>{u.location}</Text>
                    </View>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{u.type}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* All Universities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Universities</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {!universities ? (
            <View style={styles.loadingBox}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : (
            recent.map(u => (
              <TouchableOpacity
                key={u._id}
                style={styles.uniCard}
                onPress={() => router.push(`/university/${u._id}`)}
              >
                <View style={styles.uniCardLeft}>
                  {u.imageUrl ? (
                    <Image source={{ uri: u.imageUrl }} style={styles.uniThumb} />
                  ) : (
                    <View style={[styles.uniThumb, styles.uniThumbPlaceholder]}>
                      <Text style={{ fontSize: 22 }}>🏛️</Text>
                    </View>
                  )}
                </View>
                <View style={styles.uniCardBody}>
                  <Text style={styles.uniName} numberOfLines={1}>{u.name}</Text>
                  <View style={styles.locationRow}>
                    <MapPin size={12} color={Colors.textMuted} />
                    <Text style={styles.locationText}>{u.location}</Text>
                  </View>
                  <Text style={styles.uniDesc} numberOfLines={2}>{u.description}</Text>
                </View>
                <ChevronRight size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg, paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
  },
  greeting: { fontSize: 20, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  bellBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.danger,
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    margin: Spacing.xl, padding: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    ...Shadow.sm,
  },
  searchPlaceholder: { fontSize: 14, color: Colors.textMuted, flex: 1 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: Spacing.xl, marginBottom: Spacing.xl,
    backgroundColor: Colors.primary, borderRadius: Radius.lg, overflow: 'hidden',
  },
  statBox: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.lg,
    borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.2)',
  },
  statValue: { fontSize: 22, fontWeight: '700', color: '#fff' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  announcementBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.xl,
    padding: Spacing.md, backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primary + '30',
  },
  annIcon: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
  },
  annTitle: { fontSize: 13, fontWeight: '600', color: Colors.primaryDark },
  annContent: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  section: { marginBottom: Spacing.xl },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, marginBottom: Spacing.md,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  horizontalScroll: { paddingLeft: Spacing.xl },
  featuredCard: {
    width: 180, marginRight: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    overflow: 'hidden', ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  featuredImage: { width: '100%', height: 100 },
  featuredImagePlaceholder: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  featuredImageEmoji: { fontSize: 36 },
  featuredInfo: { padding: Spacing.md },
  featuredName: { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 6 },
  locationText: { fontSize: 11, color: Colors.textMuted },
  typeBadge: {
    alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2,
    backgroundColor: Colors.primaryLight, borderRadius: Radius.full,
  },
  typeBadgeText: { fontSize: 10, color: Colors.primary, fontWeight: '600', textTransform: 'capitalize' },
  uniCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.xl, marginBottom: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.md, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  uniCardLeft: { marginRight: Spacing.md },
  uniThumb: { width: 56, height: 56, borderRadius: Radius.md },
  uniThumbPlaceholder: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  uniCardBody: { flex: 1, marginRight: Spacing.sm },
  uniName: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 3 },
  uniDesc: { fontSize: 12, color: Colors.textSecondary, lineHeight: 17, marginTop: 3 },
  loadingBox: { padding: 32, alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
});
