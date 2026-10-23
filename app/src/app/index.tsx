import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

// Main menu. Each module is switched on as its build step lands (see app/README.md).
const MODULES = [
  { title: 'Farmers & farms', detail: 'Register farmer, consent, farm GPS', step: 3 },
  { title: 'Organisations & calls', detail: 'Plate units, KVK, transporters; call log', step: 4 },
  { title: 'Farm visits & grading', detail: 'Sample count, A/B/C checklist, photos', step: 5 },
  { title: 'Weather & batches', detail: 'Go/no-go for pickups; bundles ready to move', step: 6 },
  { title: 'Trips, deliveries & payments', detail: 'Vehicle, hand-over counts, UPI refs', step: 7 },
  { title: 'Dashboard', detail: '₹ per sheath, reject %, on-time payments', step: 7 },
];

type Check = { state: 'checking' } | { state: 'ok'; lookups: number; wasteCodes: number } | { state: 'error'; message: string };

function useDatabaseCheck(enabled: boolean): Check {
  const [check, setCheck] = useState<Check>({ state: 'checking' });

  useEffect(() => {
    if (!enabled) return;
    Promise.all([
      supabase.from('lookups').select('*', { count: 'exact', head: true }),
      supabase.from('waste_codes').select('*', { count: 'exact', head: true }),
    ]).then(([lookups, wasteCodes]) => {
      const error = lookups.error ?? wasteCodes.error;
      if (error) setCheck({ state: 'error', message: error.message });
      else setCheck({ state: 'ok', lookups: lookups.count ?? 0, wasteCodes: wasteCodes.count ?? 0 });
    });
  }, [enabled]);

  return check;
}

export default function HomeScreen() {
  const { session, loading } = useAuth();
  const check = useDatabaseCheck(!!session);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }
  if (!session) return <Redirect href="/login" />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.hello}>Signed in as {session.user.email}</Text>

      <Card>
        <Text style={styles.cardTitle}>Database connection</Text>
        {check.state === 'checking' && <Text style={styles.muted}>Checking…</Text>}
        {check.state === 'ok' && (
          <Text style={check.lookups > 0 && check.wasteCodes > 0 ? styles.ok : styles.error}>
            {check.lookups > 0 && check.wasteCodes > 0 ? '✓ Connected' : '✗ Connected, but the tables are empty'} ·{' '}
            {check.lookups} dropdown values · {check.wasteCodes} waste codes
          </Text>
        )}
        {check.state === 'error' && <Text style={styles.error}>✗ {check.message}</Text>}
      </Card>

      {MODULES.map((m) => (
        <Card key={m.title}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>{m.title}</Text>
            <Text style={styles.badge}>Step {m.step}</Text>
          </View>
          <Text style={styles.muted}>{m.detail}</Text>
        </Card>
      ))}

      <Button title="Sign out" variant="secondary" onPress={() => supabase.auth.signOut()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.md, gap: Spacing.md },
  hello: { color: Colors.muted },
  cardTitle: { fontSize: 17, fontWeight: '600', color: Colors.text },
  muted: { color: Colors.muted },
  ok: { color: Colors.ok, fontWeight: '600' },
  error: { color: Colors.danger, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    fontSize: 12,
    color: Colors.muted,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});
