import { useLocalSearchParams } from 'expo-router';

import { AccountFormScreen } from '@/components/account-form-screen';

export default function LoginScreen() {
  const { accountType } = useLocalSearchParams<{ accountType?: string }>();

  return (
    <AccountFormScreen
      accountType={accountType === 'Organizer' ? 'Organizer' : 'Attendee'}
      mode="login"
    />
  );
}
