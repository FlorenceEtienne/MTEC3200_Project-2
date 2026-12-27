import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AccountType = 'Attendee' | 'Organizer';
type AccountMode = 'Sign up' | 'Log in';

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
  muted: '#65736d',
  line: '#d9dfd7',
};

export default function AccountScreen() {
  const [accountType, setAccountType] = useState<AccountType>('Attendee');
  const [mode, setMode] = useState<AccountMode | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        {mode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to account type"
            onPress={() => setMode(null)}
            style={styles.backButton}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={21}
            />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to campus events"
            onPress={() => router.back()}
            style={styles.backButton}>
            <SymbolView
              tintColor={palette.ink}
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={21}
            />
          </Pressable>
        )}
        <Text style={[styles.brandText, { color: palette.ink }]}>campusloop</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + BottomTabInset + 24 },
        ]}>
        {mode === null ? (
          <View style={styles.formContent}>
            <Text style={[styles.step, { color: theme.textSecondary }]}>02 / ACCOUNT TYPE</Text>
            <Text style={[styles.title, { color: theme.text }]}>How will you use CampusLoop?</Text>

            <Text style={[styles.prompt, { color: theme.textSecondary }]}>
              Choose the account that fits what you want to do on campus.
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose attendee account"
              accessibilityState={{ selected: accountType === 'Attendee' }}
              onPress={() => setAccountType('Attendee')}
              style={({ pressed }) => [
                styles.accountOption,
                { borderColor: theme.backgroundSelected },
                accountType === 'Attendee' && styles.accountOptionSelected,
                pressed && styles.pressed,
              ]}>
              <View style={[styles.optionIcon, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView
                  tintColor="#637080"
                  name={{ ios: 'person', android: 'person', web: 'person' }}
                  size={18}
                />
              </View>
              <View style={styles.optionCopy}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>Attendee</Text>
                <Text style={[styles.optionDescription, { color: theme.textSecondary }]}>
                  Discover workshops, gatherings, and other campus events.
                </Text>
              </View>
              <Text style={[styles.optionArrow, { color: theme.text }]}>›</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose organizer account"
              accessibilityState={{ selected: accountType === 'Organizer' }}
              onPress={() => setAccountType('Organizer')}
              style={({ pressed }) => [
                styles.accountOption,
                { borderColor: theme.backgroundSelected },
                accountType === 'Organizer' && styles.accountOptionSelected,
                pressed && styles.pressed,
              ]}>
              <View style={[styles.optionIcon, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView
                  tintColor="#637080"
                  name={{ ios: 'calendar', android: 'calendar_today', web: 'calendar_today' }}
                  size={18}
                />
              </View>
              <View style={styles.optionCopy}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>Organizer</Text>
                <Text style={[styles.optionDescription, { color: theme.textSecondary }]}>
                  Create and manage events for your campus community.
                </Text>
              </View>
              <Text style={[styles.optionArrow, { color: theme.text }]}>›</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setMode('Sign up')}
              style={({ pressed }) => [
                styles.submitButton,
                styles.createAccountButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.submitText}>Create {accountType.toLowerCase()} account</Text>
              <Text style={styles.submitArrow}>→</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setMode('Log in')}
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.loginButtonText}>Log in</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.formContent}>
            <Text style={[styles.step, { color: theme.textSecondary }]}>
              {accountType === 'Attendee' ? '02 / ATTENDEE' : '02 / ORGANIZER'}
            </Text>

            <Text style={[styles.title, { color: theme.text }]}>
              {mode === 'Sign up' ? 'Create an account' : 'Welcome back'}
            </Text>
            <Text style={[styles.prompt, { color: theme.textSecondary }]}>
              {mode === 'Sign up'
                ? accountType === 'Attendee'
                  ? 'Join CampusLoop to discover what is happening at City Tech.'
                  : 'Set up an organizer account to publish campus events.'
                : accountType === 'Attendee'
                  ? 'Log in to continue discovering events at City Tech.'
                  : 'Log in to manage campus events.'}
            </Text>

            <View style={[styles.modeRow, { backgroundColor: theme.backgroundElement }]}>
              {(['Sign up', 'Log in'] as AccountMode[]).map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: mode === item }}
                  onPress={() => setMode(item)}
                  style={[
                    styles.modeButton,
                    mode === item && styles.modeButtonSelected,
                  ]}>
                  <Text
                    style={[
                      styles.modeText,
                      { color: mode === item ? '#ffffff' : palette.muted },
                    ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            {mode === 'Sign up' && (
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
              <View style={styles.passwordLabelRow}>
                <Text style={[styles.fieldLabel, { color: theme.text }]}>Password</Text>
              </View>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={mode === 'Sign up' ? 'At least 8 characters' : 'Enter your password'}
                placeholderTextColor="#9aa1a9"
                secureTextEntry
                autoComplete="password"
                style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/' as never)}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.submitText}>
                {mode === 'Sign up' ? 'Create account' : 'Log in'}
              </Text>
              <Text style={styles.submitArrow}>→</Text>
            </Pressable>

            <Text style={[styles.accountNote, { color: theme.textSecondary }]}>
              Use a campus email linked to your institution.
            </Text>
          </View>
        )}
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
  accountOption: {
    minHeight: 92,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 12,
    backgroundColor: palette.surface,
    marginTop: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountOptionSelected: {
    borderColor: palette.ink,
    backgroundColor: '#eef3e9',
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: {
    flex: 1,
    marginHorizontal: 12,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  optionDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  optionArrow: {
    fontSize: 28,
  },
  modeRow: {
    height: 44,
    borderRadius: 10,
    backgroundColor: '#e8ece5',
    flexDirection: 'row',
    marginTop: 24,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeButtonSelected: {
    backgroundColor: palette.ink,
  },
  modeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  field: {
    marginTop: 18,
  },
  passwordLabelRow: {
    flexDirection: 'row',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: palette.line,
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
  createAccountButton: {
    marginTop: 26,
  },
  loginButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginButtonText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  accountNote: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 12,
  },
  pressed: {
    opacity: 0.72,
  },
});
