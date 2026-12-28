import { SymbolView } from 'expo-symbols';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AccountType = 'Attendee' | 'Organizer';
type AccountIntent = 'signup' | 'login';

const palette = {
  background: '#f7f6f0',
  surface: '#ffffff',
  ink: '#172c26',
};

export default function AccountScreen() {
  const { intent } = useLocalSearchParams<{ intent?: string }>();
  const accountIntent: AccountIntent = intent === 'login' ? 'login' : 'signup';
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  function chooseAccountType(accountType: AccountType) {
    router.push({
      pathname: accountIntent === 'login' ? '/login' : '/signup',
      params: { accountType },
    } as never);
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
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
        <Text style={[styles.brandText, { color: palette.ink }]}>PocketShare</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}>
        <View style={styles.formContent}>
          <Text style={[styles.step, { color: theme.textSecondary }]}>02 / ACCOUNT TYPE</Text>
          <Text style={[styles.title, { color: theme.text }]}>How will you use PocketShare?</Text>
          <Text style={[styles.prompt, { color: theme.textSecondary }]}>
            Choose the account that fits what you want to do on campus.
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose attendee account"
            onPress={() => chooseAccountType('Attendee')}
            style={({ pressed }) => [
              styles.accountOption,
              { borderColor: theme.backgroundSelected },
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
            onPress={() => chooseAccountType('Organizer')}
            style={({ pressed }) => [
              styles.accountOption,
              { borderColor: theme.backgroundSelected },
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
  accountOption: {
    minHeight: 92,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: palette.surface,
    marginTop: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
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
  pressed: {
    opacity: 0.72,
  },
});
