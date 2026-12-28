import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';

const palette = {
  background: '#172c26',
  surface: '#234238',
  ink: '#f7f6f0',
  muted: '#b8c7bd',
  accent: '#d9f28a',
};

export default function ScannerLandingScreen() {
  const [showNfcNotice, setShowNfcNotice] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 16,
        },
      ]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <SymbolView
            tintColor={palette.accent}
            name={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
            size={20}
          />
          <Text style={styles.brand}>PocketShare</Text>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>01 / CARD ACCESS</Text>
          <Text style={styles.title}>Scan your event card</Text>
          <Text style={styles.description}>
            Hold your campus event card near the back of your phone to get started.
          </Text>
        </View>

        <View
          accessible
          accessibilityLabel="Illustration of a campus pass inside a scanning frame"
          style={styles.scanFrame}>
          <View style={styles.scanGrid}>
            {Array.from({ length: 6 }, (_, index) => (
              <View
                key={`grid-${index}`}
                style={[
                  styles.gridLine,
                  index < 3
                    ? { left: `${25 + index * 25}%`, top: 0, bottom: 0, width: 1 }
                    : { top: `${25 + (index - 3) * 25}%`, left: 0, right: 0, height: 1 },
                ]}
              />
            ))}
          </View>
          <View style={styles.scanRing} />
          <View style={styles.passCard}>
            <View style={styles.passHeader}>
              <SymbolView
                tintColor={palette.background}
                name={{ ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' }}
                size={17}
              />
              <SymbolView
                tintColor={palette.background}
                name={{ ios: 'wave.3.right', android: 'nfc', web: 'nfc' }}
                size={17}
              />
            </View>
            <Text style={styles.passTitle}>CAMPUS PASS</Text>
            <View style={styles.barcode}>
              {Array.from({ length: 22 }, (_, index) => (
                <View
                  key={`barcode-${index}`}
                  style={[
                    styles.barcodeLine,
                    { width: index % 3 === 0 ? 2 : 1 },
                  ]}
                />
              ))}
            </View>
          </View>
          <Text style={styles.scanHint}>TAP TO SCAN</Text>
        </View>

        {showNfcNotice && (
          <Text accessibilityLiveRegion="polite" style={styles.notice}>
            NFC scanning is not available in this Expo Go preview.
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start event card scan"
          onPress={() => setShowNfcNotice(true)}
          style={({ pressed }) => [styles.scanButton, pressed && styles.pressed]}>
          <Text style={styles.scanButtonText}>Start scan</Text>
          <SymbolView
            tintColor={palette.background}
            name={{ ios: 'viewfinder', android: 'center_focus_strong', web: 'center_focus_strong' }}
            size={19}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/home' as never)}
          style={({ pressed }) => [styles.browseButton, pressed && styles.pressed]}>
          <Text style={styles.browseButtonText}>Browse events as a guest</Text>
        </Pressable>

        <Text style={styles.footer}>Use the physical card issued by your campus.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
    paddingHorizontal: 24,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flex: 1,
    alignSelf: 'center',
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brand: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  intro: {
    marginTop: 42,
  },
  eyebrow: {
    color: palette.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    maxWidth: 330,
    color: palette.ink,
    fontSize: 38,
    lineHeight: 43,
    fontWeight: '800',
    marginTop: 14,
  },
  description: {
    maxWidth: 360,
    color: palette.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  scanFrame: {
    height: 280,
    marginTop: 24,
    borderColor: '#456557',
    borderWidth: 1,
    borderRadius: 18,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  scanGrid: {
    ...StyleSheet.absoluteFill,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: '#345247',
  },
  scanRing: {
    position: 'absolute',
    width: 202,
    height: 202,
    borderRadius: 101,
    borderColor: '#416153',
    borderWidth: 1,
  },
  passCard: {
    width: 164,
    height: 116,
    borderRadius: 14,
    backgroundColor: palette.accent,
    padding: 14,
    justifyContent: 'space-between',
    transform: [{ rotate: '-2deg' }],
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  passTitle: {
    color: palette.background,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  barcode: {
    height: 13,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 3,
    overflow: 'hidden',
  },
  barcodeLine: {
    backgroundColor: palette.background,
  },
  scanHint: {
    position: 'absolute',
    bottom: 18,
    color: palette.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  notice: {
    color: palette.accent,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
  },
  scanButton: {
    minHeight: 52,
    borderRadius: 10,
    backgroundColor: palette.accent,
    marginTop: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scanButtonText: {
    color: palette.background,
    fontSize: 15,
    fontWeight: '800',
  },
  browseButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  browseButtonText: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    color: palette.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: 12,
  },
  pressed: {
    opacity: 0.72,
  },
});
