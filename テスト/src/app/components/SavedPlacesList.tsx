import { useState, useEffect } from 'react';
import { MapPin, Loader2, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Location } from '../lib/types';
import { getGoogleUser, fetchSavedPlaces, getCachedSavedPlaces, cacheSavedPlaces } from '../lib/googleAuth';
import { ScrollArea } from './ui/scroll-area';

interface SavedPlacesListProps {
  onSelectPlace: (place: Location) => void;
  selectedPlaceId?: string;
}

export function SavedPlacesList({ onSelectPlace, selectedPlaceId }: SavedPlacesListProps) {
  const [places, setPlaces] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadSavedPlaces();
  }, []);

  const loadSavedPlaces = async () => {
    const user = getGoogleUser();
    if (!user) {
      setError('Googleアカウントにログインしてください');
      return;
    }

    // キャッシュから読み込み
    const cached = getCachedSavedPlaces();
    if (cached && cached.length > 0) {
      setPlaces(cached);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const savedPlaces = await fetchSavedPlaces(user.accessToken);
      setPlaces(savedPlaces);
      cacheSavedPlaces(savedPlaces);
    } catch (err) {
      console.error('Error loading saved places:', err);
      setError('保存済みの場所を読み込めませんでした');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">読み込み中...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground mb-4">{error}</p>
        <Button onClick={loadSavedPlaces} variant="outline" size="sm">
          再試行
        </Button>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className="text-center py-8">
        <Star className="size-12 mx-auto text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground mb-2">
          保存済みの場所がありません
        </p>
        <p className="text-xs text-muted-foreground">
          Google マップで場所を保存すると、ここに表示されます
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[300px]">
      <div className="space-y-1">
        {places.map((place) => (
          <button
            key={place.placeId || place.name}
            onClick={() => onSelectPlace(place)}
            className={`w-full text-left p-3 rounded-md hover:bg-accent transition-colors ${
              selectedPlaceId === place.placeId ? 'bg-accent' : ''
            }`}
          >
            <div className="flex items-start gap-2">
              <MapPin className="size-4 mt-0.5 flex-shrink-0 text-primary" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{place.name}</div>
                {place.address && (
                  <div className="text-xs text-muted-foreground truncate">
                    {place.address}
                  </div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  );
}
