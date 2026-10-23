import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Button, Field } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Redirect href="/" />;

  async function signIn() {
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <View style={styles.form}>
        <Text style={styles.title}>AgriLoop</Text>
        <Text style={styles.subtitle}>Areca sheath pilot · team sign-in</Text>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="you@example.com"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />
        {error && <Text style={styles.error}>{error}</Text>}
        <Button title="Sign in" onPress={signIn} loading={busy} disabled={!email || !password} />
        <Text style={styles.note}>
          Team accounts are created by the admin in Supabase (Authentication → Users → Add user).
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: Spacing.lg },
  form: { gap: Spacing.md, width: '100%', maxWidth: 420, alignSelf: 'center' },
  title: { fontSize: 32, fontWeight: '700', color: Colors.primary },
  subtitle: { fontSize: 16, color: Colors.muted, marginBottom: Spacing.sm },
  error: { color: Colors.danger },
  note: { fontSize: 13, color: Colors.muted },
});
