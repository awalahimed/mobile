import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Image, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft, MapPin, Globe, Calendar, BookOpen,
  Star, ChevronRight, MessageSquare, ClipboardList,
} from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { Id } from '@/convex/_generated/dataModel';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

type Tab = 'departments' | 'reviews' | 'requirements';

export default function UniversityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('departments');

  const university = useQuery(api.universities.get, { id: id as Id<'universities'> });
  const departments = useQuery(api.departments.listByUniversity, { universityId: id as Id<'universities'> });
  const reviews = useQuery(api.reviews.listByUniversity, {
    universityId: id as Id<'universities'>,
    status: 'approved',
  });
  const requirements = useQuery(api.admissionRequirements.listByUniversity, {
    universityId: id as Id<'universities'>,
  });

  if (!university) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          {university.imageUrl ? (
            <Image source={{ uri: university.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Text style={{ fontSize: 64 }}>🏛️</Text>
            </View>
          )}
          <View style={styles.heroOverlay} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.uniName}>{university.name}</Text>
              <View style={styles.locationRow}>
                <MapPin size={13} color={Colors.textMuted} />
                <Text style={styles.locationText}>{university.location}</Text>
              </View>
            </View>
            <View style={[styles.typeBadge, university.type === 'public' ? styles.badgeBlue : styles.badgeYellow]}>
              <Text style={[styles.typeBadgeText, university.type === 'public' ? styles.badgeTextBlue : styles.badgeTextYellow]}>
                {university.type}
              </Text>
            </View>
          </View>

          {/* Meta row */}
          <View style={styles.metaRow}>
            {university.established && (
              <View style={styles.metaItem}>
                <Calendar size={14} color={Colors.textMuted} />
                <Text style={styles.metaText}>Est. {university.established}</Text>
              </View>
            )}
            {departments && (
              <View style={styles.metaItem}>
                <BookOpen size={14} color={Colors.textMuted} />
                <Text style={styles.metaText}>{departments.length} Departments</Text>
              </View>
            )}
            {avgRating !== null && (
              <View style={styles.metaItem}>
                <Star size={14} color="#fbbf24" fill="#fbbf24" />
                <Text style={styles.metaText}>{avgRating.toFixed(1)} ({reviews?.length})</Text>
              </View>
            )}
          </View>

          <Text style={styles.description}>{university.description}</Text>

          {university.website && (
            <View style={styles.websiteRow}>
              <Globe size={14} color={Colors.primary} />
              <Text style={styles.websiteText}>{university.website}</Text>
            </View>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {([
            { key: 'departments', label: 'Departments', icon: BookOpen, count: departments?.length },
            { key: 'reviews', label: 'Reviews', icon: MessageSquare, count: reviews?.length },
            { key: 'requirements', label: 'Requirements', icon: ClipboardList, count: requirements?.length },
          ] as const).map(t => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabBtn, tab === t.key && styles.tabBtnActive]}
              onPress={() => setTab(t.key)}
            >
              <t.icon size={15} color={tab === t.key ? Colors.primary : Colors.textMuted} />
              <Text style={[styles.tabLabel, tab === t.key && styles.tabLabelActive]}>
                {t.label}
                {t.count !== undefined ? ` (${t.count})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.tabContent}>
          {tab === 'departments' && (
            <DepartmentsTab departments={departments} universityId={id} />
          )}
          {tab === 'reviews' && (
            <ReviewsTab reviews={reviews} />
          )}
          {tab === 'requirements' && (
            <RequirementsTab requirements={requirements} departments={departments} />
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function DepartmentsTab({ departments, universityId }: { departments: any[] | undefined; universityId: string }) {
  const router = useRouter();
  if (!departments) return <LoadingView />;
  if (departments.length === 0) return <EmptyView message="No departments listed yet." />;
  return (
    <View style={styles.tabList}>
      {departments.map(d => (
        <TouchableOpacity
          key={d._id}
          style={styles.deptCard}
          onPress={() => router.push(`/department/${d._id}`)}
        >
          <View style={styles.deptCardLeft}>
            <View style={[styles.streamBadge, d.stream === 'Natural' ? styles.streamNatural : d.stream === 'Social' ? styles.streamSocial : styles.streamBoth]}>
              <Text style={[styles.streamText, d.stream === 'Natural' ? styles.streamTextNatural : d.stream === 'Social' ? styles.streamTextSocial : styles.streamTextBoth]}>
                {d.stream}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deptName}>{d.name}</Text>
              <Text style={styles.deptDesc} numberOfLines={2}>{d.description}</Text>
              <View style={styles.deptMeta}>
                <Text style={styles.deptMetaText}>{d.duration} years</Text>
                {d.capacity && <Text style={styles.deptMetaText}>· {d.capacity} seats</Text>}
              </View>
            </View>
          </View>
          <ChevronRight size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

function ReviewsTab({ reviews }: { reviews: any[] | undefined }) {
  if (!reviews) return <LoadingView />;
  if (reviews.length === 0) return <EmptyView message="No approved reviews yet." />;
  return (
    <View style={styles.tabList}>
      {reviews.map(r => (
        <View key={r._id} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={styles.reviewAvatar}>
              <Text style={styles.reviewAvatarText}>{r.studentName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewName}>{r.studentName}</Text>
              {r.department && <Text style={styles.reviewDept}>{r.department}</Text>}
            </View>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={13} color="#fbbf24" fill={i <= r.rating ? '#fbbf24' : 'none'} />
              ))}
            </View>
          </View>
          <Text style={styles.reviewComment}>{r.comment}</Text>
          {r.graduationYear && (
            <Text style={styles.reviewYear}>Class of {r.graduationYear}</Text>
          )}
        </View>
      ))}
    </View>
  );
}

function RequirementsTab({ requirements, departments }: { requirements: any[] | undefined; departments: any[] | undefined }) {
  if (!requirements) return <LoadingView />;
  if (requirements.length === 0) return <EmptyView message="No admission requirements listed yet." />;
  const getDeptName = (id: string) => departments?.find(d => d._id === id)?.name ?? 'Unknown';
  return (
    <View style={styles.tabList}>
      {requirements.map(r => (
        <View key={r._id} style={styles.reqCard}>
          <View style={styles.reqHeader}>
            <Text style={styles.reqDept}>{getDeptName(r.departmentId)}</Text>
            <View style={[styles.streamBadge, r.stream === 'Natural' ? styles.streamNatural : styles.streamSocial]}>
              <Text style={[styles.streamText, r.stream === 'Natural' ? styles.streamTextNatural : styles.streamTextSocial]}>
                {r.stream}
              </Text>
            </View>
          </View>
          <View style={styles.reqScoreRow}>
            <Text style={styles.reqScoreLabel}>Minimum Score</Text>
            <Text style={styles.reqScore}>{r.minimumScore}</Text>
          </View>
          {r.requiredSubjects.length > 0 && (
            <View style={styles.subjectsWrap}>
              <Text style={styles.subjectsLabel}>Required Subjects</Text>
              <View style={styles.subjectsList}>
                {r.requiredSubjects.map((s: string) => (
                  <View key={s} style={styles.subjectChip}>
                    <Text style={styles.subjectChipText}>{s}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {r.additionalNotes && (
            <Text style={styles.reqNotes}>{r.additionalNotes}</Text>
          )}
          <Text style={styles.reqYear}>Academic Year: {r.academicYear}</Text>
        </View>
      ))}
    </View>
  );
}

function LoadingView() {
  return (
    <View style={styles.loadingBox}>
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

function EmptyView({ message }: { message: string }) {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  hero: { position: 'relative', height: 220 },
  heroImage: { width: '100%', height: 220 },
  heroPlaceholder: { backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  backBtn: {
    position: 'absolute', top: 16, left: 16,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center',
  },
  infoCard: {
    backgroundColor: Colors.surface, margin: Spacing.xl,
    borderRadius: Radius.lg, padding: Spacing.xl,
    ...Shadow.md, borderWidth: 1, borderColor: Colors.border,
    marginTop: -24,
  },
  infoTopRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm },
  uniName: { fontSize: 20, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: 13, color: Colors.textMuted },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, marginLeft: 8 },
  badgeBlue: { backgroundColor: Colors.primaryLight },
  badgeYellow: { backgroundColor: '#fef3c7' },
  typeBadgeText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  badgeTextBlue: { color: Colors.primary },
  badgeTextYellow: { color: '#92400e' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginVertical: Spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: Colors.textSecondary },
  description: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: Spacing.md },
  websiteRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  websiteText: { fontSize: 13, color: Colors.primary },
  tabsContainer: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    marginHorizontal: Spacing.xl, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 4, paddingVertical: Spacing.md,
  },
  tabBtnActive: { backgroundColor: Colors.primaryLight, borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  tabLabelActive: { color: Colors.primary, fontWeight: '700' },
  tabContent: { paddingHorizontal: Spacing.xl },
  tabList: { gap: Spacing.md },
  deptCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  deptCardLeft: { flex: 1, flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  streamBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, alignSelf: 'flex-start' },
  streamNatural: { backgroundColor: Colors.primaryLight },
  streamSocial: { backgroundColor: '#fef3c7' },
  streamBoth: { backgroundColor: '#d1fae5' },
  streamText: { fontSize: 10, fontWeight: '700' },
  streamTextNatural: { color: Colors.primary },
  streamTextSocial: { color: '#92400e' },
  streamTextBoth: { color: '#065f46' },
  deptName: { fontSize: 15, fontWeight: '600', color: Colors.text, marginBottom: 3 },
  deptDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 4 },
  deptMeta: { flexDirection: 'row', gap: 4 },
  deptMetaText: { fontSize: 12, color: Colors.textMuted },
  reviewCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  reviewAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  reviewAvatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  reviewName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  reviewDept: { fontSize: 12, color: Colors.textMuted },
  starsRow: { flexDirection: 'row', gap: 2 },
  reviewComment: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: 6 },
  reviewYear: { fontSize: 12, color: Colors.textMuted },
  reqCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  reqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  reqDept: { fontSize: 15, fontWeight: '700', color: Colors.text, flex: 1, marginRight: 8 },
  reqScoreRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.background, borderRadius: Radius.md,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  reqScoreLabel: { fontSize: 13, color: Colors.textSecondary },
  reqScore: { fontSize: 22, fontWeight: '700', color: Colors.primary },
  subjectsWrap: { marginBottom: Spacing.md },
  subjectsLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  subjectsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subjectChip: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: Colors.background, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
  },
  subjectChipText: { fontSize: 12, color: Colors.textSecondary },
  reqNotes: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginBottom: 6, fontStyle: 'italic' },
  reqYear: { fontSize: 12, color: Colors.textMuted },
  loadingBox: { padding: 32, alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
  emptyBox: { padding: 32, alignItems: 'center' },
  emptyText: { color: Colors.textMuted, fontSize: 14 },
});
