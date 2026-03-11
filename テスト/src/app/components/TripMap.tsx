import { useEffect, useRef, useState } from 'react';
import { Trip } from '../lib/types';
import { getGoogleMapsApiKey } from '../lib/config';
import { MapPin } from 'lucide-react';

interface TripMapProps {
  trips: Trip[];
  selectedYear: string;
}

export function TripMap({ trips, selectedYear }: TripMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string>('');
  const [locationCount, setLocationCount] = useState(0);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);

  const apiKey = getGoogleMapsApiKey();

  // Google Maps APIの読み込み
  useEffect(() => {
    if (!apiKey) {
      setError('Google Maps APIキーが設定されていません。設定から追加してください。');
      return;
    }

    let checkLoadedInterval: NodeJS.Timeout | null = null;
    let timeoutId: NodeJS.Timeout | null = null;

    // 既に読み込まれているかチェック
    if (window.google?.maps?.Map && window.google?.maps?.marker?.AdvancedMarkerElement) {
      setIsLoaded(true);
      return;
    }

    // スクリプトが既に存在するかチェック
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      // Wait for the API to be fully loaded
      checkLoadedInterval = setInterval(() => {
        if (window.google?.maps?.Map && window.google?.maps?.marker?.AdvancedMarkerElement) {
          if (checkLoadedInterval) clearInterval(checkLoadedInterval);
          if (timeoutId) clearTimeout(timeoutId);
          setIsLoaded(true);
        }
      }, 100);
      
      // Timeout after 10 seconds
      timeoutId = setTimeout(() => {
        if (checkLoadedInterval) clearInterval(checkLoadedInterval);
        if (!window.google?.maps?.Map || !window.google?.maps?.marker?.AdvancedMarkerElement) {
          setError('Google Maps APIの読み込みに失敗しました');
        }
      }, 10000);
      
      return () => {
        if (checkLoadedInterval) clearInterval(checkLoadedInterval);
        if (timeoutId) clearTimeout(timeoutId);
      };
    }

    // Google Maps APIスクリプトを追加（markerライブラリを含む）
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,marker&loading=async&v=weekly`;
    script.async = true;
    script.defer = true;

    script.addEventListener('load', () => {
      // Wait for google.maps.marker.AdvancedMarkerElement to be available
      checkLoadedInterval = setInterval(() => {
        if (window.google?.maps?.Map && window.google?.maps?.marker?.AdvancedMarkerElement) {
          if (checkLoadedInterval) clearInterval(checkLoadedInterval);
          if (timeoutId) clearTimeout(timeoutId);
          setIsLoaded(true);
        }
      }, 100);
      
      // Timeout after 10 seconds
      timeoutId = setTimeout(() => {
        if (checkLoadedInterval) clearInterval(checkLoadedInterval);
        if (!window.google?.maps?.Map || !window.google?.maps?.marker?.AdvancedMarkerElement) {
          setError('Google Maps APIの読み込みに失敗しました');
        }
      }, 10000);
    });

    script.addEventListener('error', () => {
      setError('Google Maps APIの読み込みに失敗しました');
    });

    document.head.appendChild(script);

    return () => {
      if (checkLoadedInterval) clearInterval(checkLoadedInterval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [apiKey]);

  // マップの初期化
  useEffect(() => {
    if (!isLoaded || !mapRef.current || map) return;

    const newMap = new google.maps.Map(mapRef.current, {
      center: { lat: 35.6762, lng: 139.6503 }, // 東京
      zoom: 5,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true,
      mapId: 'DEMO_MAP_ID', // Required for AdvancedMarkerElement
    });

    setMap(newMap);
  }, [isLoaded, map]);

  // マーカーの更新
  useEffect(() => {
    if (!map || !isLoaded) return;

    // 既存のマーカーをクリア
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // フィルタリングされた旅行のみを表示
    const filteredTrips = selectedYear === 'all' 
      ? trips 
      : trips.filter(trip => new Date(trip.startDate).getFullYear().toString() === selectedYear);

    const locations: { lat: number; lng: number; trip: Trip; location: any }[] = [];

    // すべての旅行から位置情報を収集
    filteredTrips.forEach(trip => {
      trip.itineraries.forEach(itinerary => {
        // 複数の場所に対応（locations配列）
        if (itinerary.locations && itinerary.locations.length > 0) {
          itinerary.locations.forEach(loc => {
            if (loc.lat && loc.lng) {
              locations.push({
                lat: loc.lat,
                lng: loc.lng,
                trip,
                location: loc,
              });
            }
          });
        }
        // 下位互換性: 単一のlocationにも対応
        else if (itinerary.location?.lat && itinerary.location?.lng) {
          locations.push({
            lat: itinerary.location.lat,
            lng: itinerary.location.lng,
            trip,
            location: itinerary.location,
          });
        }
      });
    });

    setLocationCount(locations.length);
    console.log('TripMap: 位置情報の数', locations.length);
    console.log('TripMap: 位置情報', locations);

    if (locations.length === 0) {
      // 位置情報がない場合はデフォルトの位置に戻す
      map.setCenter({ lat: 35.6762, lng: 139.6503 });
      map.setZoom(5);
      return;
    }

    // マーカーを追加
    const bounds = new google.maps.LatLngBounds();
    locations.forEach(({ lat, lng, trip, location }) => {
      const marker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat, lng },
        map,
        title: location.name,
      });

      // 情報ウィンドウを追加
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 4px 0; font-weight: 600;">${location.name}</h3>
            <p style="margin: 0 0 4px 0; font-size: 14px; color: #666;">${trip.title}</p>
            ${location.address ? `<p style="margin: 0; font-size: 12px; color: #999;">${location.address}</p>` : ''}
          </div>
        `,
      });

      marker.addListener('gmp-click', () => {
        infoWindow.open(map, marker);
      });

      markersRef.current.push(marker);
      bounds.extend({ lat, lng });
    });

    // すべてのマーカーが表示されるように調整
    map.fitBounds(bounds);

    // ズームが近すぎる場合は調整
    const listener = google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
      const currentZoom = map.getZoom();
      if (currentZoom && currentZoom > 15) {
        map.setZoom(15);
      }
    });

    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map, trips, selectedYear, isLoaded]);

  if (!apiKey) {
    return (
      <div className="h-[600px] flex items-center justify-center bg-muted rounded-lg">
        <div className="text-center p-8">
          <MapPin className="size-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-2">Google Maps APIキーが設定されていません</p>
          <p className="text-sm text-muted-foreground">設定から Google Maps API キーを追加してください</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[600px] flex items-center justify-center bg-muted rounded-lg">
        <div className="text-center p-8">
          <MapPin className="size-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-[600px] flex items-center justify-center bg-muted rounded-lg">
        <div className="text-center p-8">
          <MapPin className="size-12 mx-auto text-muted-foreground mb-4 animate-pulse" />
          <p className="text-muted-foreground">マップを読み込んでいます...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={mapRef} className="h-[600px] rounded-lg overflow-hidden border" />
      {locationCount === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-background/90 p-8 rounded-lg border shadow-lg">
            <MapPin className="size-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center mb-2">
              位置情報が登録されていません
            </p>
            <p className="text-sm text-muted-foreground text-center">
              旅行の日程に場所を追加すると地図上に表示されま
            </p>
          </div>
        </div>
      )}
    </div>
  );
}