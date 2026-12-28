import AsyncStorage from '@react-native-async-storage/async-storage';

type AccountType = 'attendee' | 'organizer';

const ACCOUNT_NAME_KEY_PREFIX = 'pocketshare.account-name.v1:';

function getAccountNameKey(accountType: AccountType, email: string) {
  return `${ACCOUNT_NAME_KEY_PREFIX}${accountType}:${email.trim().toLowerCase()}`;
}

export async function saveAccountName(
  accountType: AccountType,
  email: string,
  name: string
) {
  await AsyncStorage.setItem(getAccountNameKey(accountType, email), name.trim());
}

export async function loadAccountName(accountType: AccountType, email: string) {
  return AsyncStorage.getItem(getAccountNameKey(accountType, email));
}
