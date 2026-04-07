import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar,
} from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Bell, Calendar, AlertCircle, Info, Clock } from 'lucide-react-native';
import { Colors, Spacing, Radius, Shadow } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const TYPE_CONFIG = {
  general: { color: Colors.primary, bg: Colors.primaryLight, icon: Info, label: 'General' },
  admission: { color: '#0e9f6e', bg: '#d1fae5', icon: Bell, label: 'Admission' },
  deadline: { color: '#e02424', bg: '#fee2e2', icon: Clock, label: 'Deadline' },
  event: { color: '#c27803', bg: '#fef3c7', icon: Calendar, label: 'Event' },
} as const;

export default function AnnouncementsScreen() {
  const announcements = useQuery(api.announcements.list, { activeOnly: true });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>Announcements</Text>
        {announcements && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{announcements.length}</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {!announcements ? (
          <View style={styles.loadingBox}>
            <Text style={styles.loadingText}>Loading announcements...</Text>
          </View>
        ) : announcements.length === 0 ? (
          <View style={styles.emptyBox}>
            <Bell size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No announcements</Text>
            <Text style={styles.emptySubtitle}>Check back later for updates</Text>
          </View>
        ) : (
          announcements.map(a => {
            const config = TYPE_CONFIG[a.type] ?? TYPE_CONFIG.general;
            const IconComp = config.icon;
            const isExpired = a.expiresAt && a.expiresAt < Date.now();
            return (
              <View key={a._id} style={[styles.card, isExpired && styles.cardExpired]}>
                <View style={[styles.iconWrap, { backgroundColor: config.bg }]}>
                  <IconComp size={20} color={config.color} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <View style={[styles.typeBadge, { backgroundColor: config.bg }]}>
                      <Text style={[styles.typeBadgeText, { color: config.color }]}>{config.label}</Text>
                    </View>
                    {a.expiresAt && (
                      <Text style={styles.expiresText}>
                        {isExpired ? 'Expired' : `Expires ${new Date(a.expiresAt).toLocaleDateString()}`}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.cardTitle}>{a.title}</Text>
                  <Text style={styles.cardContent}>{a.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}</Text>
                </View>
              </View>
            );
          })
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
  pageTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  countBadge: {
    paddingHorizontal: 8, paddingVertical: 2,
    backgroundColor: Colors.primary, borderRadius: Radius.full,
  },
  countText: { fontSize: 12, color: '#fff', fontWeight: '700' },
  list: { flex: 1, paddingTop: Spacing.md },
  card: {
    flexDirection: 'row', gap: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    marginHorizontal: Spacing.xl, marginBottom: Spacing.md,
    padding: Spacing.lg, ...Shadow.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  cardExpired: { opacity: 0.6 },
  iconWrap: {
    width: 44, height: 44, borderRadius: Radius.md,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardBody: { flex: 1 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  expiresText: { fontSize: 11, color: Colors.textMuted },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  cardContent: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  loadingBox: { padding: 48, alignItems: 'center' },
  loadingText: { color: Colors.textMuted, fontSize: 14 },
  emptyBox: { padding: 64, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary },
});
