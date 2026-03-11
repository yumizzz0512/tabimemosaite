import { useState, useEffect, useRef } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPin, ExternalLink, X } from 'lucide-react';
import { Button } from './ui/button';
import { Location } from '../lib/types';

interface PlacesAutocompleteProps {
  value?: Location;
  onChange: (place: Location | undefined) => void;
  apiKey?: string;
}

export function PlacesAutocomplete({ value, onChange, apiKey }: PlacesAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value?.name || '');
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string>('');
  const preventBlurRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Prevent mousedown on autocomplete dropdown from propagating
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.pac-container')) {
        e.stopPropagation();
        preventBlurRef.current = true;
      }
    };

    document.addEventListener('mousedown', handleMouseDown, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
    };
  }, []);

  useEffect(() => {
    if (!apiKey) {
      setError('');
      setIsLoaded(false);
      return;
    }

    let checkLoadedInterval: NodeJS.Timeout | null = null;
    let timeoutId: NodeJS.Timeout | null = null;

    // Load Google Maps API via script tag with loading=async
    const loadGoogleMaps = () => {
      // Check if already loaded
      if (window.google?.maps?.places?.Autocomplete) {
        setIsLoaded(true);
        setError('');
        return;
      }

      // Check if script is already loading
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        // Wait for the API to be fully loaded
        checkLoadedInterval = setInterval(() => {
          if (window.google?.maps?.places?.Autocomplete) {
            if (checkLoadedInterval) clearInterval(checkLoadedInterval);
            if (timeoutId) clearTimeout(timeoutId);
            setIsLoaded(true);
            setError('');
          }
        }, 100);
        
        // Timeout after 10 seconds
        timeoutId = setTimeout(() => {
          if (checkLoadedInterval) clearInterval(checkLoadedInterval);
          if (!window.google?.maps?.places?.Autocomplete) {
            setError('APIの読み込みに失敗しました');
            setIsLoaded(false);
          }
        }, 10000);
        
        return;
      }

      // Create script element with loading=async and v=beta
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async&v=beta`;
      script.async = true;
      script.defer = true;

      script.addEventListener('load', () => {
        // Wait for google.maps.places.Autocomplete to be available
        checkLoadedInterval = setInterval(() => {
          if (window.google?.maps?.places?.Autocomplete) {
            if (checkLoadedInterval) clearInterval(checkLoadedInterval);
            if (timeoutId) clearTimeout(timeoutId);
            setIsLoaded(true);
            setError('');
          }
        }, 100);
        
        // Timeout after 10 seconds
        timeoutId = setTimeout(() => {
          if (checkLoadedInterval) clearInterval(checkLoadedInterval);
          if (!window.google?.maps?.places?.Autocomplete) {
            setError('APIの読み込みに失敗しました');
            setIsLoaded(false);
          }
        }, 10000);
      });

      script.addEventListener('error', () => {
        console.error('Google Maps API loading error');
        setError('APIキーが無効です');
        setIsLoaded(false);
      });

      document.head.appendChild(script);
    };

    loadGoogleMaps();

    // Cleanup
    return () => {
      if (checkLoadedInterval) clearInterval(checkLoadedInterval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [apiKey]);

  useEffect(() => {
    if (!isLoaded || !inputRef.current || autocompleteRef.current) return;

    try {
      // Suppress console warnings temporarily
      const originalWarn = console.warn;
      console.warn = (...args) => {
        const message = args[0]?.toString() || '';
        if (message.includes('google.maps.places.Autocomplete')) {
          // Suppress the deprecation warning
          return;
        }
        originalWarn.apply(console, args);
      };

      const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
        fields: ['place_id', 'formatted_address', 'name', 'geometry'],
      });

      // Restore console.warn
      console.warn = originalWarn;

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();

        if (!place.geometry || !place.geometry.location) {
          console.log('No geometry found for place');
          return;
        }

        const placeResult: Location = {
          name: place.name || '',
          address: place.formatted_address,
          placeId: place.place_id,
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
          mapUrl: place.place_id
            ? `https://www.google.com/maps/place/?q=place_id:${place.place_id}`
            : undefined,
        };

        setInputValue(placeResult.name);
        onChange(placeResult);
        preventBlurRef.current = true;
        
        // Reset the flag after a short delay
        setTimeout(() => {
          preventBlurRef.current = false;
        }, 100);
      });

      autocompleteRef.current = autocomplete;
    } catch (err) {
      console.error('Autocomplete initialization error:', err);
      setError('場所検索の初期化に失敗しました');
    }
  }, [isLoaded, onChange]);

  useEffect(() => {
    // Update input value when external value changes
    if (value && value.name !== inputValue) {
      setInputValue(value.name);
    } else if (!value && inputValue) {
      // Only clear if it's an external change
      setInputValue('');
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // If user clears the input manually, clear the location
    if (!newValue) {
      onChange(undefined);
    }
  };

  const handleClear = () => {
    setInputValue('');
    onChange(undefined);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Don't restore value immediately - wait to see if user is clicking on autocomplete
    setTimeout(() => {
      if (!preventBlurRef.current && value && inputValue !== value.name) {
        setInputValue(value.name);
      }
    }, 200);
  };

  const handleFocus = () => {
    // Clear the prevent blur flag when focusing
    preventBlurRef.current = false;
  };

  return (
    <div className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none z-10" />
      <Input
        id="place-input"
        ref={inputRef}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        placeholder={
          error
            ? error
            : isLoaded
            ? '場所を検索...'
            : apiKey
            ? '読み込み中...'
            : '場所を入力...'
        }
        className="pl-9 pr-9"
        disabled={!!error || !apiKey}
        autoComplete="off"
      />
      {inputValue && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 size-7 z-10"
          onClick={handleClear}
        >
          <X className="size-4" />
        </Button>
      )}
      {!apiKey && (
        <div className="text-sm text-muted-foreground mt-2">
          ※ Google Maps APIキーを設定すると、場所の検索機能が利用できます
        </div>
      )}
    </div>
  );
}