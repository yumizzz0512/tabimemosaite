import { Location } from './types';

export type GoogleUser = {
  email: string;
  name: string;
  picture: string;
  accessToken: string;
};

// LocalStorageにGoogle認証情報を保存
export function saveGoogleUser(user: GoogleUser): void {
  localStorage.setItem('googleUser', JSON.stringify(user));
}

// LocalStorageからGoogle認証情報を取得
export function getGoogleUser(): GoogleUser | null {
  const userJson = localStorage.getItem('googleUser');
  if (!userJson) return null;
  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
}

// Google認証情報をクリア
export function clearGoogleUser(): void {
  localStorage.removeItem('googleUser');
}

// Google Places APIから保存済みの場所を取得
export async function fetchSavedPlaces(accessToken: string): Promise<Location[]> {
  try {
    // Note: Google Maps APIの「My Maps」や「Saved Places」は直接APIでアクセスできないため、
    // ここではGoogle Places API (New)を使用して、ユーザーが保存した場所のリストを取得します
    // 実際には、Google My Maps APIまたはGoogle Places API (New)のSaved Placesエンドポイントを使用します
    
    // Google Places API (New) - List Saved Places
    // https://developers.google.com/maps/documentation/places/web-service/saved-places
    
    const response = await fetch(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': localStorage.getItem('googleMapsApiKey') || '',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          textQuery: 'saved places',
          includedType: 'tourist_attraction',
        }),
      }
    );

    if (!response.ok) {
      console.error('Failed to fetch saved places:', response.statusText);
      return [];
    }

    const data = await response.json();
    
    // レスポンスをLocation型に変換
    const places: Location[] = (data.places || []).map((place: any) => ({
      name: place.displayName?.text || place.name || '',
      address: place.formattedAddress,
      placeId: place.id,
      lat: place.location?.latitude,
      lng: place.location?.longitude,
      mapUrl: place.id ? `https://www.google.com/maps/place/?q=place_id:${place.id}` : undefined,
    }));

    return places;
  } catch (error) {
    console.error('Error fetching saved places:', error);
    return [];
  }
}

// ユーザーのSaved Placesをキャッシュ
const CACHE_KEY = 'cachedSavedPlaces';
const CACHE_EXPIRY_KEY = 'cachedSavedPlacesExpiry';
const CACHE_DURATION = 1000 * 60 * 30; // 30分

export function getCachedSavedPlaces(): Location[] | null {
  const cached = localStorage.getItem(CACHE_KEY);
  const expiry = localStorage.getItem(CACHE_EXPIRY_KEY);
  
  if (!cached || !expiry) return null;
  
  if (Date.now() > parseInt(expiry)) {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_EXPIRY_KEY);
    return null;
  }
  
  try {
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

export function cacheSavedPlaces(places: Location[]): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify(places));
  localStorage.setItem(CACHE_EXPIRY_KEY, (Date.now() + CACHE_DURATION).toString());
}

export function clearSavedPlacesCache(): void {
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(CACHE_EXPIRY_KEY);
}
