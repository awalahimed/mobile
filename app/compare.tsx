import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Image, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Star, BookOpen, Users, MapPin, Calendar } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Id } from '@/convex/_generated/dataModel';

export default function CompareScreen() {
  const router = useRouter();
  const { ids } = useLocalSearchParams<{ ids: string }>();
  const idList = (ids ?? '').split(',').filter(Boolean) as Id<'universities'>[];

  const u0 = useQuery(api.universities.get, idList[0] ? { id: idList[0] } : 'skip');
  const u1 = useQuery(api.universities.get, idList[1] ? { id: idList[1] } : 'skip');
  const u2 = useQuery(api.universities.get, idList[2] ? { id: idList[2] } : 'skip');

  const d0 = useQuery(api.departments.listByUniversity, idList[0] ? { universityId: idList[0] } : 'skip');
  const d1 = useQuery(api.departments.listByUniversity, idList[1] ? { universityId: idList[1] } : 'skip');
  const d2 = useQuery(api.departments.listByUniversity, idList[2] ? { universityId: idList[2] } : 'skip');

  const r0 = useQuery(api.reviews.listByUniversity, idList[0] ? { universityId: idList[0], status: 'approved' } : 'skip');
  const r1 = useQuery(api.reviews.listByUniversity, idList[1] ? { universityId: idList[1], status: 'approved' } : 'skip');
  const r2 = useQuery(api.reviews.listByUniversity, idList[2] ? { universityId: idList[2], status: 'approved' } : 'skip');

  const req0 = useQuery(api.admissionRequirements.listByUniversity, idList[0] ? { universityId: idList[0] } : 'skip');
  const req1 = useQuery(api.admissionRequirements.listByUniversity, idList[1] ? { universityId: idList[1] } : 'skip');
  const req2 = useQuery(api.admissionRequirements.listByUniversity, idList[2] ? { universityId: idList[2] } : 'skip');

  const unis = [u0, u1, u2].slice(0, idList.length);
  const depts = [d0, d1, d2].slice(0, idList.length);
  const reviews = [r0, r1, r2].slice(0, idList.length);
  const reqs = [req0, req1, req2].slice(0, idList.length);

  const avgRating = (revs: typeof r0) => {
    if (!revs || revs.length === 0) return null;
    return (revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1);
  };

  const minScore = (r: typeof req0) => {
    if (!r || r.length === 0) return '—';
    return Math.min(...r.map(x => x.minimumScore)).toString();
  };

  if (unis.some(u => u === undefined)) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compare Universities</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* University headers */}
        <View style={styles.uniHeaderRow}>
          {unis.map((u, i) => (
            <View key={i} style={styles.uniHeaderCell}>
              {u?.imageUrl ? (
                <Image source={{ uri: u.imageUrl }} style={styles.uniThumb} />
              ) : (
                <View style={[styles.uniThumb, styles.uniThumbPlaceholder]}>
                  <Text style={{ fontSize: 20 }}>🏛️</Text>
                </View>
              )}
              <Text style={styles.uniName} numberOfLines={2}>{u?.name}</Text>
              <View style={styles.locationRow}>
                <MapPin size={10} color={Colors.textMuted} />
                <Text style={styles.locationText} numberOfLines={1}>{u?.location}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Comparison rows */}
        <CompareSection title="Overview">
          <CompareRow
            label="Type"
            values={unis.map(u => u?.type ?? '—')}
            renderValue={(v) => (
              <View style={[styles.badge, v === 'public' ? styles.badgeBlue : styles.badgeYellow]}>
                <Text style={[styles.badgeText, v === 'public' ? styles.badgeTextBlue : styles.badgeTextYellow]}>
                  {v}
                </Text>
              </View>
            )}
          />
          <CompareRow
            label="Established"
            values={unis.map(u => u?.established?.toString() ?? '—')}
          />
          <CompareRow
            label="Departments"
            values={depts.map(d => d?.length.toString() ?? '—')}
            highlight
            renderValue={(v) => (
              <View style={styles.statCell}>
                <BookOpen size={13} color={Colors.primary} />
                <Text style={styles.statValue}>{v}</Text>
              </View>
            )}
          />
        </CompareSection>

        <CompareSection title="Admission">
          <CompareRow
            label="Min Score"
            values={reqs.map(r => minScore(r))}
            highlight
            renderValue={(v) => (
              <Text style={[styles.bigValue, { color: v === '—' ? Colors.textMuted : Colors.primary }]}>
                {v}
              </Text>
            )}
          />
          <CompareRow
            label="Requirements"
            values={reqs.map(r => r ? `${r.length} set${r.length !== 1 ? 's' : ''}` : '—')}
          />
        </CompareSection>

        <CompareSection title="Student Reviews">
          <CompareRow
            label="Avg Rating"
            values={reviews.map(r => avgRating(r) ?? '—')}
            highlight
            renderValue={(v) => (
              <View style={styles.ratingCell}>
                <Star size={13} color="#fbbf24" fill={v !== '—' ? '#fbbf24' : 'none'} />
                <Text style={[styles.bigValue, { color: v === '—' ? Colors.textMuted : Colors.text }]}>
                  {v}
                </Text>
              </View>
            )}
          />
          <CompareRow
            label="Total Reviews"
            values={reviews.map(r => r?.length.toString() ?? '—')}
          />
        </CompareSection>

        {/* Department list comparison */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Departments</Text>
          <View style={styles.deptRow}>
            {depts.map((d, i) => (
              <View key={i} style={styles.deptCell}>
                {d?.map(dept => (
                  <View key={dept._id} style={styles.deptChip}>
                    <Text style={styles.deptChipText} numberOfLines={1}>{dept.name}</Text>
                  </View>
                ))}
                {(!d || d.length === 0) && (
                  <Text style={styles.emptyText}>—</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* View buttons */}
        <View style={styles.viewRow}>
          {unis.map((u, i) => (
            <TouchableOpacity
              key={i}
              style={styles.viewBtn}
              onPress={() => router.push(`/university/${idList[i]}`)}
            >
              <Text style={styles.viewBtnText} numberOfLines={1}>View {u?.name?.split(' ')[0]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function CompareSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function CompareRow({
  label, values, highlight, renderValue,
}: {
  label: string;
  values: (string | undefined)[];
  highlight?: boolean;
  renderValue?: (v: string) => React.ReactNode;
}) {
  return (
    <View style={[styles.compareRow, highlight && styles.compareRowHighlight]}>
      <Text style={styles.compareLabel}>{label}</Text>
      <View style={styles.compareValues}>
        {values.map((v, i) => (
          <View key={i} style={styles.compareValueCell}>
            {renderValue ? renderValue(v ?? '—') : (
              <Text style={styles.compareValue}>{v ?? '—'}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const COL = Math.floor(100 / 3);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  uniHeaderRow: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    paddingVertical: Spacing.md,
  },
  uniHeaderCell: {
    flex: 1, alignItems: 'center', paddingHorizontal: Spacing.sm,
    borderRightWidth: 1, borderRightColor: Colors.border,
  },
  uniThumb: { width: 52, height: 52, borderRadius: Radius.md, marginBottom: 6 },
  uniThumbPlaceholder: {
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  uniName: { fontSize: 12, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: 3 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  locationText: { fontSize: 10, color: Colors.textMuted },
  section: { marginHorizontal: Spacing.xl, marginTop: Spacing.lg },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.sm },
  sectionCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadow.sm,
  },
  compareRow: {
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
  },
  compareRowHighlight: { backgroundColor: Colors.primaryLight + '40' },
  compareLabel: { fontSize: 11, color: Colors.textMuted, marginBottom: 6, fontWeight: '600' },
  compareValues: { flexDirection: 'row' },
  compareValueCell: { flex: 1, alignItems: 'center' },
  compareValue: { fontSize: 13, color: Colors.text, fontWeight: '500', textAlign: 'center' },
  bigValue: { fontSize: 18, fontWeight: '800', color: Colors.text },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  badgeBlue: { backgroundColor: Colors.primaryLight },
  badgeYellow: { backgroundColor: '#fef3c7' },
  badgeText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  badgeTextBlue: { color: Colors.primary },
  badgeTextYellow: { color: '#92400e' },
  statCell: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statValue: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  ratingCell: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deptRow: { flexDirection: 'row', gap: Spacing.sm },
  deptCell: { flex: 1, gap: 4 },
  deptChip: {
    backgroundColor: Colors.primaryLight, borderRadius: Radius.sm,
    paddingHorizontal: 6, paddingVertical: 3,
  },
  deptChipText: { fontSize: 10, color: Colors.primary, fontWeight: '500' },
  emptyText: { fontSize: 13, color: Colors.textMuted },
  viewRow: {
    flexDirection: 'row', gap: Spacing.sm,
    marginHorizontal: Spacing.xl, marginTop: Spacing.xl,
  },
  viewBtn: {
    flex: 1, backgroundColor: Colors.primary, borderRadius: Radius.md,
    paddingVertical: Spacing.md, alignItems: 'center',
  },
  viewBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: Colors.textMuted },
});
