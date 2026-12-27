import AsyncStorage from '@react-native-async-storage/async-storage';

const ATTENDEE_NAME_KEY_PREFIX = 'pocketshare.attendee-name.v1:';

function getAttendeeNameKey(email: string) {
  return `${ATTENDEE_NAME_KEY_PREFIX}${email.trim().toLowerCase()}`;
}

export async function saveAttendeeName(email: string, name: string) {
  await AsyncStorage.setItem(getAttendeeNameKey(email), name.trim());
}

export async function loadAttendeeName(email: string) {
  return AsyncStorage.getItem(getAttendeeNameKey(email));
}
