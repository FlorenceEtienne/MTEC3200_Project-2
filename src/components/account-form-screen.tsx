import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { loadAccountName, saveAccountName } from '../../lib/account-store';
import { loadAttendeeName, saveAttendeeName } from '../../lib/attendee-store';

type AccountType = 'Attendee' | 'Organizer';
type AccountMode = 'signup' | 'login';

type AccountFormScreenProps = {
  accountType: AccountType;
  mode: AccountMode;
};

function getNameFromEmail(email: string) {
  return (
    email
      .split('@')[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Attendee'
  );
}

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
};

export function AccountFormScreen({ accountType, mode }: AccountFormScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState('');
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isSignup = mode === 'signup';

  async function handleSubmit() {
    const normalizedEmail = email.trim();
    try {
      let accountName = name.trim();
      const accountTypeKey = accountType === 'Organizer' ? 'organizer' : 'attendee';
      if (isSignup) {
        accountName ||= getNameFromEmail(normalizedEmail);
        if (normalizedEmail) {
          await saveAccountName(accountTypeKey, normalizedEmail, accountName);
          if (accountType === 'Attendee') {
            await saveAttendeeName(normalizedEmail, accountName);
          }
        }
      } else {
        accountName =
          (normalizedEmail
            ? (await loadAccountName(accountTypeKey, normalizedEmail)) ||
              (accountType === 'Attendee' ? await loadAttendeeName(normalizedEmail) : null)
            : null) ||
          getNameFromEmail(normalizedEmail);
      }

      if (accountType === 'Organizer') {
        router.replace({
          pathname: '/organizer',
          params: { name: accountName },
        } as never);
        return;
      }

      router.replace({
        pathname: '/attendee',
        params: { name: accountName },
      } as never);
    } catch {
      setSubmitError('We could not access your attendee details. Please try again.');
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to account type"
          onPress={() => router.back()}
          style={styles.backButton}>
          <SymbolView
            tintColor={palette.ink}
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={21}
          />
        </Pressable>
        <Text style={[styles.brandText, { color: palette.ink }]}>PocketShare</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}>
        <View style={styles.formContent}>
          <Text style={[styles.step, { color: theme.textSecondary }]}>
            02 / {accountType.toUpperCase()}
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>
            {isSignup ? 'Create an account' : 'Welcome back'}
          </Text>
          <Text style={[styles.prompt, { color: theme.textSecondary }]}>
            {isSignup
              ? accountType === 'Attendee'
                ? 'Join PocketShare to discover what is happening at City Tech.'
                : 'Set up an organizer account to publish campus events.'
              : accountType === 'Attendee'
                ? 'Log in to continue discovering events at City Tech.'
                : 'Log in to manage campus events.'}
          </Text>

          {isSignup && (
            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: theme.text }]}>Full name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor="#9aa1a9"
                style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
                autoComplete="name"
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: theme.text }]}>Campus email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@citytech.cuny.edu"
              placeholderTextColor="#9aa1a9"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: theme.text }]}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
              placeholderTextColor="#9aa1a9"
              secureTextEntry
              autoComplete="password"
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
            <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Log in'}</Text>
            <Text style={styles.submitArrow}>→</Text>
          </Pressable>

          {submitError ? (
            <Text accessibilityLiveRegion="polite" style={styles.submitError}>
              {submitError}
            </Text>
          ) : null}

          <Text style={[styles.accountNote, { color: theme.textSecondary }]}>
            Use a campus email linked to your institution.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 96,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 38,
    height: 54,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 20,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 38,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 38,
  },
  step: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  title: {
    maxWidth: 300,
    fontSize: 38,
    lineHeight: 43,
    fontWeight: '800',
  },
  prompt: {
    maxWidth: 310,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  field: {
    marginTop: 18,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 9,
    backgroundColor: palette.surface,
    paddingHorizontal: 14,
    fontSize: 15,
    color: palette.ink,
  },
  submitButton: {
    height: 52,
    borderRadius: 10,
    backgroundColor: palette.ink,
    marginTop: 24,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  submitArrow: {
    color: '#ffffff',
    fontSize: 20,
  },
  accountNote: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 12,
  },
  submitError: {
    color: '#b42318',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  pressed: {
    opacity: 0.72,
  },
});
