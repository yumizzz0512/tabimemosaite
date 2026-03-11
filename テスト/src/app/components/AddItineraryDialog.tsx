import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Plus, X, Image as ImageIcon, MapPin } from 'lucide-react';
import { Itinerary, Location } from '../lib/types';
import { PlacesAutocompleteWithSaved } from './PlacesAutocompleteWithSaved';
import { getGoogleMapsApiKey } from '../lib/config';

interface AddItineraryDialogProps {
  onAddItinerary?: (itinerary: Itinerary) => void;
  onEditItinerary?: (itinerary: Itinerary) => void;
  defaultDate?: string;
  editingItinerary?: Itinerary;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  minDate?: string;
  maxDate?: string;
}

export function AddItineraryDialog({ 
  onAddItinerary, 
  onEditItinerary,
  defaultDate, 
  editingItinerary,
  open: controlledOpen,
  onOpenChange,
  minDate,
  maxDate,
}: AddItineraryDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [date, setDate] = useState(defaultDate || '');
  const [time, setTime] = useState('');
  const [activity, setActivity] = useState('');
  const [notes, setNotes] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | undefined>(undefined);
  const [imagesSelected, setImagesSelected] = useState(false);

  const isEditing = !!editingItinerary;
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleOpenChange = (newOpen: boolean) => {
    if (isControlled) {
      onOpenChange?.(newOpen);
    } else {
      setInternalOpen(newOpen);
    }
  };

  useEffect(() => {
    if (open) {
      if (editingItinerary) {
        setDate(editingItinerary.date);
        setTime(editingItinerary.time || '');
        setActivity(editingItinerary.activity);
        setNotes(editingItinerary.notes || '');
        setImages(editingItinerary.images || []);
        // 下位互換性: locationがあればlocationsに変換
        const initialLocations = editingItinerary.locations || (editingItinerary.location ? [editingItinerary.location] : []);
        setLocations(initialLocations);
        setCurrentLocation(undefined);
        setImagesSelected(!!editingItinerary.images && editingItinerary.images.length > 0);
      } else {
        setDate(defaultDate || '');
        setTime('');
        setActivity('');
        setNotes('');
        setImages([]);
        setLocations([]);
        setCurrentLocation(undefined);
        setImagesSelected(false);
      }
    }
  }, [editingItinerary, defaultDate, open]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages((prev) => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
    
    // Reset input
    e.target.value = '';
    setImagesSelected(true);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (images.length === 1) {
      setImagesSelected(false);
    }
  };

  const handleAddLocation = () => {
    if (currentLocation) {
      setLocations((prev) => [...prev, currentLocation]);
      setCurrentLocation(undefined);
    }
  };

  const handleRemoveLocation = (index: number) => {
    setLocations((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date || !time || !activity) {
      return;
    }

    // 保存時に現在選択中の場所があれば、locations配列に追加
    let finalLocations = [...locations];
    if (currentLocation && !finalLocations.some(loc => loc.placeId === currentLocation.placeId)) {
      finalLocations.push(currentLocation);
    }

    const itinerary: Itinerary = {
      id: editingItinerary?.id || crypto.randomUUID(),
      date,
      time,
      activity,
      notes: notes || undefined,
      images: images.length > 0 ? images : undefined,
      locations: finalLocations.length > 0 ? finalLocations : undefined,
    };

    console.log('保存する日程:', itinerary);
    console.log('場所情報:', finalLocations);

    if (isEditing && onEditItinerary) {
      onEditItinerary(itinerary);
    } else if (onAddItinerary) {
      onAddItinerary(itinerary);
    }
    
    // リセット
    if (!isEditing) {
      setTime('');
      setActivity('');
      setNotes('');
      setImages([]);
      setLocations([]);
      setCurrentLocation(undefined);
      setImagesSelected(false);
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 text-white">
            <Plus className="size-4" />
            予定を追加
          </Button>
        </DialogTrigger>
      )}
      <DialogContent 
        className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => {
          // Google Places Autocompleteのサジェストをクリックしたときは閉じない
          const target = e.target as HTMLElement;
          if (target.closest('.pac-container')) {
            e.preventDefault();
          }
        }}
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditing ? '予定を編集' : '予定を追加'}</DialogTitle>
            <DialogDescription>
              日程の詳細を入力してください
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="date">日付</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                min={minDate}
                max={maxDate}
                className="pr-0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="time">時間</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="pr-0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="activity">アクティビティ</Label>
              <Input
                id="activity"
                placeholder="例：清水寺を観光"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label>場所（任意）</Label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <PlacesAutocompleteWithSaved
                    apiKey={getGoogleMapsApiKey()}
                    value={currentLocation}
                    onChange={(place) => setCurrentLocation(place)}
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleAddLocation}
                  disabled={!currentLocation}
                  size="icon"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 text-white flex-shrink-0"
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              {locations.length > 0 && (
                <div className="mt-2 space-y-2">
                  {locations.map((loc, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-md">
                      <MapPin className="size-4 text-muted-foreground flex-shrink-0" />
                      <span className="flex-1 text-sm">{loc.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-6 flex-shrink-0"
                        onClick={() => handleRemoveLocation(index)}
                      >
                        <X className="size-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">メモ（任意）</Label>
              <Textarea
                id="notes"
                placeholder="メモや詳細情報を入力"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="images">画像（任意）</Label>
              <div className="flex items-center gap-2">
                <input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('images')?.click()}
                  className="w-full"
                >
                  <ImageIcon className="size-4 mr-2" />
                  ファイルを選択する
                </Button>
              </div>
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 size-6"
                        onClick={() => handleRemoveImage(index)}
                      >
                        <X className="size-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 text-white">{isEditing ? '更新' : '追加'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}