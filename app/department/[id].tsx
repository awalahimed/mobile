import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar,
} from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BookOpen, Users, Clock, Star, Send } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { Id } from '@/convex/_generated/dataModel';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { TextInput } from 'react-native';

export default function DepartmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const department = useQuery(api.departments.get, { id: id as Id<'departments'> });
  const requirements = useQuery(api.admissionRequirements.listByDepartment, {
    departmentId: id as Id<'departments'>,
  });

  if (!department) {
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{department.name}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero card */}
        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <BookOpen size={32} color={Colors.primary} />
          </View>
          <Text style={styles.deptName}>{department.name}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.streamBadge, department.stream === 'Natural' ? styles.streamNatural : department.stream === 'Social' ? styles.streamSocial : styles.streamBoth]}>
              <Text style={[styles.streamText, department.stream === 'Natural' ? styles.streamTextNatural : department.stream === 'Social' ? styles.streamTextSocial : styles.streamTextBoth]}>
                {department.stream} Stream
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Clock size={16} color={Colors.textMuted} />
              <Text style={styles.statValue}>{department.duration} years</Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>
            {department.capacity && (
              <View style={[styles.statItem, styles.statItemBorder]}>
                <Users size={16} color={Colors.textMuted} />
                <Text style={styles.statValue}>{department.capacity}</Text>
                <Text style={styles.statLabel}>Capacity</Text>
              </View>
            )}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this Department</Text>
          <Text style={styles.description}>{department.description}</Text>
        </View>

        {/* Admission Requirements */}
        {requirements && requirements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Admission Requirements</Text>
            {requirements.map(r => (
              <View key={r._id} style={styles.reqCard}>
                <View style={styles.reqHeader}>
                  <View style={[styles.streamBadge, r.stream === 'Natural' ? styles.streamNatural : styles.streamSocial]}>
                    <Text style={[styles.streamText, r.stream === 'Natural' ? styles.streamTextNatural : styles.streamTextSocial]}>
                      {r.stream}
                    </Text>
                  </View>
                  <Text style={styles.reqYear}>{r.academicYear}</Text>
                </View>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreLabel}>Minimum Score</Text>
                  <Text style={styles.scoreValue}>{r.minimumScore}</Text>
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
              </View>
            ))}
          </View>
        )}

        {/* Write a Review */}
        <WriteReviewSection universityId={department.universityId} departmentName={department.name} />

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function WriteReviewSection({ universityId, departmentName }: { universityId: Id<'universities'>; departmentName: string }) {
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);
  const createReview = useMutation(api.reviews.create);

  async function handleSubmit() {
    if (!name.trim() || !comment.trim()) return;
    await createReview({
      universityId,
      studentName: name.trim(),
      rating,
      comment: comment.trim(),
      department: departmentName,
    });
    setSubmitted(true);
    setName('');
    setComment('');
    setRating(5);
  }

  if (submitted) {
    return (
      <View style={styles.section}>
        <View style={styles.successBox}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={styles.successTitle}>Review Submitted!</Text>
          <Text style={styles.successSubtitle}>Your review is pending approval.</Text>
          <TouchableOpacity onPress={() => setSubmitted(false)}>
            <Text style={styles.writeAnotherBtn}>Write another review</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Write a Review</Text>
      <View style={styles.reviewForm}>
        <Text style={styles.formLabel}>Your Name</Text>
        <TextInput
          style={styles.formInput}
          placeholder="Enter your name"
          placeholderTextColor={Colors.textMuted}
          value={name}
          onChangeText={setName}
        />
        <Text style={styles.formLabel}>Rating</Text>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map(i => (
            <TouchableOpacity key={i} onPress={() => setRating(i)}>
              <Star size={28} color="#fbbf24" fill={i <= rating ? '#fbbf24' : 'none'} />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.formLabel}>Your Review</Text>
        <TextInput
          style={[styles.formInput, styles.formTextarea]}
          placeholder="Share your experience..."
          placeholderTextColor={Colors.textMuted}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.submitBtn, (!name.trim() || !comment.trim()) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!name.trim() || !comment.trim()}
        >
          <Send size={16} color="#fff" />
          <Text style={styles.submitBtnText}>Submit Review</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: Radius.md,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: Colors.text, textAlign: 'center', marginHorizontal: 8 },
  heroCard: {
    backgroundColor: Colors.surface, margin: Spacing.xl,
    borderRadius: Radius.lg, padding: Spacing.xl,
    alignItems: 'center', ...Shadow.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  heroIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  deptName: { fontSize: 20, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: Spacing.sm },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.lg },
  streamBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  streamNatural: { backgroundColor: Colors.primaryLight },
  streamSocial: { backgroundColor: '#fef3c7' },
  streamBoth: { backgroundColor: '#d1fae5' },
  streamText: { fontSize: 12, fontWeight: '700' },
  streamTextNatural: { color: Colors.primary },
  streamTextSocial: { color: '#92400e' },
  streamTextBoth: { color: '#065f46' },
  statsRow: { flexDirection: 'row', width: '100%' },
  statItem: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: Spacing.sm },
  statItemBorder: { borderLeftWidth: 1, borderLeftColor: Colors.border },
  statValue: { fontSize: 18, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: 12, color: Colors.textMuted },
  section: { marginHorizontal: Spacing.xl, marginBottom: Spacing.xl },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  description: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22 },
  reqCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  reqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  reqYear: { fontSize: 12, color: Colors.textMuted },
  scoreBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.background, borderRadius: Radius.md,
    padding: Spacing.md, marginBottom: Spacing.md,
  },
  scoreLabel: { fontSize: 13, color: Colors.textSecondary },
  scoreValue: { fontSize: 24, fontWeight: '700', color: Colors.primary },
  subjectsWrap: { marginBottom: Spacing.sm },
  subjectsLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  subjectsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subjectChip: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: Colors.background, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
  },
  subjectChipText: { fontSize: 12, color: Colors.textSecondary },
  reqNotes: { fontSize: 13, color: Colors.textSecondary, fontStyle: 'italic', marginTop: 4 },
  reviewForm: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  formLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6, marginTop: 12 },
  formInput: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md,
    padding: Spacing.md, fontSize: 14, color: Colors.text, backgroundColor: Colors.background,
  },
  formTextarea: { minHeight: 90, textAlignVertical: 'top' },
  ratingRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primary, borderRadius: Radius.md,
    padding: Spacing.lg, marginTop: Spacing.lg,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  successBox: { alignItems: 'center', padding: Spacing.xl, gap: 8 },
  successEmoji: { fontSize: 48 },
  successTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  successSubtitle: { fontSize: 14, color: Colors.textSecondary },
  writeAnotherBtn: { fontSize: 14, color: Colors.primary, fontWeight: '600', marginTop: 8 },
  loadingBox: { flex: 1, padding: 48, alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
});
