// Google Maps API設定
// APIキーを取得するには: https://developers.google.com/maps/documentation/javascript/get-api-key
// Places APIを有効にする必要があります

// 実際のAPIキーをここに設定してください
// 例: export const GOOGLE_MAPS_API_KEY = 'YOUR_API_KEY_HERE';
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// Google OAuth Client ID
// 取得するには: https://console.cloud.google.com/apis/credentials
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// LocalStorageに保存されたAPIキーを取得する関数
export function getGoogleMapsApiKey(): string {
  if (GOOGLE_MAPS_API_KEY) {
    return GOOGLE_MAPS_API_KEY;
  }
  return localStorage.getItem('googleMapsApiKey') || '';
}

// LocalStorageにAPIキーを保存する関数
export function setGoogleMapsApiKey(apiKey: string): void {
  localStorage.setItem('googleMapsApiKey', apiKey);
}

// LocalStorageに保存されたGoogle Client IDを取得する関数
export function getGoogleClientId(): string {
  if (GOOGLE_CLIENT_ID) {
    return GOOGLE_CLIENT_ID;
  }
  return localStorage.getItem('googleClientId') || '';
}

// LocalStorageにGoogle Client IDを保存する関数
export function setGoogleClientId(clientId: string): void {
  localStorage.setItem('googleClientId', clientId);
}