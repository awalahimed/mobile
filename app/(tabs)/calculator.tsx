import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRouter } from 'expo-router';
import { Calculator, ChevronRight, MapPin, CheckCircle, XCircle } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { useState, useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

const SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'English', 'Amharic', 'History', 'Geography',
  'Economics', 'Civics', 'ICT',
];

const NATURAL_SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];
const SOCIAL_SUBJECTS = ['Economics', 'History', 'Geography', 'Civics', 'English', 'Amharic'];

type Stream = 'Natural' | 'Social';

export default function CalculatorScreen() {
  const router = useRouter();
  const [stream, setStream] = useState<Stream>('Natural');
  const [scores, setScores] = useState<Record<string, string>>({});
  const [calculated, setCalculated] = useState(false);

  const allRequirements = useQuery(api.admissionRequirements.listAllWithDetails, {});

  const relevantSubjects = stream === 'Natural' ? NATURAL_SUBJECTS : SOCIAL_SUBJECTS;

  const totalScore = useMemo(() => {
    return relevantSubjects.reduce((sum, subj) => {
      const val = parseFloat(scores[subj] || '0');
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [scores, relevantSubjects]);

  const qualifiedResults = useMemo(() => {
    if (!calculated || !allRequirements) return [];

    return allRequirements
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter(r => r.stream === stream && totalScore >= r.minimumScore)
      .sort((a, b) => b.minimumScore - a.minimumScore);
  }, [calculated, allRequirements, stream, totalScore]);

  const notQualifiedResults = useMemo(() => {
    if (!calculated || !allRequirements) return [];

    return allRequirements
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter(r => r.stream === stream && totalScore < r.minimumScore)
      .sort((a, b) => a.minimumScore - b.minimumScore)
      .slice(0, 5); // show top 5 closest misses
  }, [calculated, allRequirements, stream, totalScore]);

  function handleCalculate() {
    setCalculated(true);
  }

  function handleReset() {
    setScores({});
    setCalculated(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <View style={styles.topBar}>
        <Calculator size={20} color={Colors.primary} />
        <Text style={styles.pageTitle}>Score Calculator</Text>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Stream selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Your Stream</Text>
          <View style={styles.streamRow}>
            {(['Natural', 'Social'] as Stream[]).map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.streamBtn, stream === s && styles.streamBtnActive]}
                onPress={() => { setStream(s); setScores({}); setCalculated(false); }}
              >
                <Text style={[styles.streamBtnText, stream === s && styles.streamBtnTextActive]}>
                  {s} Science
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Score inputs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enter Your Scores</Text>
          <Text style={styles.sectionSubtitle}>Enter scores out of 100 for each subject</Text>
          <View style={styles.scoresGrid}>
            {relevantSubjects.map(subj => (
              <View key={subj} style={styles.scoreItem}>
                <Text style={styles.scoreLabel}>{subj}</Text>
                <TextInput
                  style={styles.scoreInput}
                  placeholder="0"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="numeric"
                  maxLength={3}
                  value={scores[subj] || ''}
                  onChangeText={val => {
                    const num = parseFloat(val);
                    if (val === '' || (!isNaN(num) && num >= 0 && num <= 100)) {
                      setScores(s => ({ ...s, [subj]: val }));
                      setCalculated(false);
                    }
                  }}
                />
              </View>
            ))}
          </View>

          {/* Total score preview */}
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Total Score</Text>
            <Text style={styles.totalValue}>{totalScore.toFixed(1)}</Text>
            <Text style={styles.totalMax}>/ {relevantSubjects.length * 100}</Text>
          </View>
        </View>

        {/* Calculate button */}
        <TouchableOpacity style={styles.calcBtn} onPress={handleCalculate}>
          <Calculator size={18} color="#fff" />
          <Text style={styles.calcBtnText}>Find Matching Universities</Text>
        </TouchableOpacity>

        {/* Results */}
        {calculated && (
          <View style={styles.section}>
            {/* Qualified */}
            <View style={styles.resultHeader}>
              <CheckCircle size={18} color={Colors.secondary} />
              <Text style={[styles.resultTitle, { color: Colors.secondary }]}>
                You Qualify For ({qualifiedResults.length})
              </Text>
            </View>

            {qualifiedResults.length === 0 ? (
              <View style={styles.emptyResult}>
                <Text style={styles.emptyResultText}>
                  No matches found. Try improving your scores or check Social stream.
                </Text>
              </View>
            ) : (
              qualifiedResults.map(r => (
                <TouchableOpacity
                  key={r._id}
                  style={styles.resultCard}
                  onPress={() => router.push(`/university/${r.universityId}`)}
                >
                  <View style={styles.resultCardLeft}>
                    <Text style={styles.resultUni} numberOfLines={1}>{r.university.name}</Text>
                    <Text style={styles.resultDept} numberOfLines={1}>{r.department.name}</Text>
                    <View style={styles.resultMeta}>
                      <MapPin size={11} color={Colors.textMuted} />
                      <Text style={styles.resultMetaText}>{r.university.location}</Text>
                    </View>
                  </View>
                  <View style={styles.resultCardRight}>
                    <View style={styles.scoreMatchBox}>
                      <Text style={styles.scoreMatchLabel}>Min Score</Text>
                      <Text style={styles.scoreMatchValue}>{r.minimumScore}</Text>
                    </View>
                    <View style={styles.marginBox}>
                      <Text style={styles.marginText}>
                        +{(totalScore - r.minimumScore).toFixed(1)}
                      </Text>
                    </View>
                    <ChevronRight size={14} color={Colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))
            )}

            {/* Near misses */}
            {notQualifiedResults.length > 0 && (
              <>
                <View style={[styles.resultHeader, { marginTop: Spacing.xl }]}>
                  <XCircle size={18} color={Colors.danger} />
                  <Text style={[styles.resultTitle, { color: Colors.danger }]}>
                    Almost There (need more points)
                  </Text>
                </View>
                {notQualifiedResults.map(r => (
                  <TouchableOpacity
                    key={r._id}
                    style={[styles.resultCard, styles.resultCardMiss]}
                    onPress={() => router.push(`/university/${r.universityId}`)}
                  >
                    <View style={styles.resultCardLeft}>
                      <Text style={styles.resultUni} numberOfLines={1}>{r.university.name}</Text>
                      <Text style={styles.resultDept} numberOfLines={1}>{r.department.name}</Text>
                      <View style={styles.resultMeta}>
                        <MapPin size={11} color={Colors.textMuted} />
                        <Text style={styles.resultMetaText}>{r.university.location}</Text>
                      </View>
                    </View>
                    <View style={styles.resultCardRight}>
                      <View style={styles.scoreMatchBox}>
                        <Text style={styles.scoreMatchLabel}>Min Score</Text>
                        <Text style={[styles.scoreMatchValue, { color: Colors.danger }]}>
                          {r.minimumScore}
                        </Text>
                      </View>
                      <View style={[styles.marginBox, styles.marginBoxMiss]}>
                        <Text style={[styles.marginText, { color: Colors.danger }]}>
                          -{(r.minimumScore - totalScore).toFixed(1)}
                        </Text>
                      </View>
                      <ChevronRight size={14} color={Colors.textMuted} />
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Reset */}
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>Reset & Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 32 }} />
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
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  container: { flex: 1 },
  section: { marginHorizontal: Spacing.xl, marginTop: Spacing.xl },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  sectionSubtitle: { fontSize: 12, color: Colors.textMuted, marginBottom: Spacing.md },
  streamRow: { flexDirection: 'row', gap: Spacing.md },
  streamBtn: {
    flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.md,
    backgroundColor: Colors.surface, borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center',
  },
  streamBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  streamBtnText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  streamBtnTextActive: { color: Colors.primary },
  scoresGrid: { gap: Spacing.sm },
  scoreItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  scoreLabel: { fontSize: 14, color: Colors.text, fontWeight: '500', flex: 1 },
  scoreInput: {
    width: 70, textAlign: 'center',
    fontSize: 16, fontWeight: '700', color: Colors.primary,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.sm, paddingVertical: 6,
    backgroundColor: Colors.background,
  },
  totalBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: Spacing.lg,
    backgroundColor: Colors.primary, borderRadius: Radius.lg, padding: Spacing.lg,
  },
  totalLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  totalValue: { fontSize: 28, fontWeight: '800', color: '#fff' },
  totalMax: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  calcBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primary, borderRadius: Radius.lg,
    marginHorizontal: Spacing.xl, marginTop: Spacing.xl,
    paddingVertical: Spacing.lg, ...Shadow.md,
  },
  calcBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  resultHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md,
  },
  resultTitle: { fontSize: 15, fontWeight: '700' },
  resultCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: '#d1fae5', ...Shadow.sm,
  },
  resultCardMiss: { borderColor: '#fee2e2' },
  resultCardLeft: { flex: 1, marginRight: Spacing.sm },
  resultUni: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  resultDept: { fontSize: 13, color: Colors.primary, fontWeight: '500', marginBottom: 4 },
  resultMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  resultMetaText: { fontSize: 11, color: Colors.textMuted },
  resultCardRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreMatchBox: { alignItems: 'center' },
  scoreMatchLabel: { fontSize: 9, color: Colors.textMuted, textTransform: 'uppercase' },
  scoreMatchValue: { fontSize: 16, fontWeight: '700', color: Colors.secondary },
  marginBox: {
    paddingHorizontal: 8, paddingVertical: 3,
    backgroundColor: '#d1fae5', borderRadius: Radius.full,
  },
  marginBoxMiss: { backgroundColor: '#fee2e2' },
  marginText: { fontSize: 12, fontWeight: '700', color: Colors.secondary },
  emptyResult: {
    padding: Spacing.xl, backgroundColor: Colors.surface,
    borderRadius: Radius.lg, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  emptyResultText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  resetBtn: {
    marginTop: Spacing.xl, padding: Spacing.lg,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', backgroundColor: Colors.surface,
  },
  resetBtnText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
});
