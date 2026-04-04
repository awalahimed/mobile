import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Image, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'expo-router';
import { Search, MapPin, ChevronRight, X, SlidersHorizontal } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

const LOCATIONS = ['All', 'Addis Ababa', 'Dire Dawa', 'Mekelle', 'Gondar', 'Bahir Dar', 'Hawassa', 'Jimma', 'Adama'];
const TYPES = ['All', 'public', 'private'] as const;

export default function ExploreScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All');
  const [type, setType] = useState<'All' | 'public' | 'private'>('All');
  const [showFilters, setShowFilters] = useState(false);

  const universities = useQuery(api.universities.list, {
    search: search.length > 1 ? search : undefined,
    location: location !== 'All' ? location : undefined,
    type: type !== 'All' ? type : undefined,
  });

  const hasFilters = location !== 'All' || type !== 'All';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>Universities</Text>
        <TouchableOpacity
          style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
          onPress={() => setShowFilters(v => !v)}
        >
          <SlidersHorizontal size={16} color={hasFilters ? Colors.primary : Colors.textSecondary} />
          {hasFilters && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Search size={16} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search universities..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <X size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <Text style={styles.filterLabel}>Location</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            {LOCATIONS.map(loc => (
              <TouchableOpacity
                key={loc}
                style={[styles.chip, location === loc && styles.chipActive]}
                onPress={() => setLocation(loc)}
              >
                <Text style={[styles.chipText, location === loc && styles.chipTextActive]}>{loc}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={[styles.filterLabel, { marginTop: Spacing.sm }]}>Type</Text>
          <View style={styles.typeRow}>
            {TYPES.map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.typeChip, type === t && styles.chipActive]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.chipText, type === t && styles.chipTextActive]}>
                  {t === 'All' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {universities ? `${universities.length} universities found` : 'Loading...'}
        </Text>
        {hasFilters && (
          <TouchableOpacity onPress={() => { setLocation('All'); setType('All'); }}>
            <Text style={styles.clearFilters}>Clear filters</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {!universities ? (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>Loading universities...</Text>
          </View>
        ) : universities.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTitle}>No universities found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          universities.map(u => (
            <TouchableOpacity
              key={u._id}
              style={styles.card}
              onPress={() => router.push(`/university/${u._id}`)}
            >
              {u.imageUrl ? (
                <Image source={{ uri: u.imageUrl }} style={styles.cardImage} />
              ) : (
                <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
                  <Text style={{ fontSize: 40 }}>🏛️</Text>
                </View>
              )}
              <View style={styles.cardBody}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardName} numberOfLines={2}>{u.name}</Text>
                  <View style={[styles.badge, u.type === 'public' ? styles.badgeBlue : styles.badgeYellow]}>
                    <Text style={[styles.badgeText, u.type === 'public' ? styles.badgeTextBlue : styles.badgeTextYellow]}>
                      {u.type}
                    </Text>
                  </View>
                </View>
                <View style={styles.locationRow}>
                  <MapPin size={12} color={Colors.textMuted} />
                  <Text style={styles.locationText}>{u.location}</Text>
                  {u.established && <Text style={styles.estText}>· Est. {u.established}</Text>}
                </View>
                <Text style={styles.cardDesc} numberOfLines={2}>{u.description}</Text>
                <View style={styles.cardFooter}>
                  {u.featured && (
                    <View style={styles.featuredBadge}>
                      <Text style={styles.featuredBadgeText}>⭐ Featured</Text>
                    </View>
                  )}
                  <View style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>View Details</Text>
                    <ChevronRight size={14} color={Colors.primary} />
                  </View>
                </View>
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  filterBtn: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  filterDot: {
    position: 'absolute', top: 6, right: 6,
    width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.primary,
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    margin: Spacing.lg, padding: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadow.sm,
  },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text },
  filtersPanel: {
    backgroundColor: Colors.surface, paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  filterLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  chipScroll: { marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  chipText: { fontSize: 13, color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary, fontWeight: '600' },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeChip: {
    paddingHorizontal: 16, paddingVertical: 6, borderRadius: Radius.full,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
  },
  resultsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm,
  },
  resultsText: { fontSize: 13, color: Colors.textSecondary },
  clearFilters: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  list: { flex: 1 },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    overflow: 'hidden', ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  cardImage: { width: '100%', height: 140 },
  cardImagePlaceholder: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  cardBody: { padding: Spacing.lg },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 },
  cardName: { fontSize: 16, fontWeight: '700', color: Colors.text, flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  badgeBlue: { backgroundColor: Colors.primaryLight },
  badgeYellow: { backgroundColor: '#fef3c7' },
  badgeText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  badgeTextBlue: { color: Colors.primary },
  badgeTextYellow: { color: '#92400e' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  locationText: { fontSize: 12, color: Colors.textMuted },
  estText: { fontSize: 12, color: Colors.textMuted },
  cardDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featuredBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    backgroundColor: '#fef3c7', borderRadius: Radius.full,
  },
  featuredBadgeText: { fontSize: 11, color: '#92400e', fontWeight: '600' },
  viewBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewBtnText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  loadingBox: { padding: 48, alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
  emptyBox: { padding: 48, alignItems: 'center' },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary },
});
