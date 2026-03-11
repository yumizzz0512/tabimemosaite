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
import { Plus, X, Image as ImageIcon, Pencil } from 'lucide-react';
import { Trip } from '../lib/types';

interface AddTripDialogProps {
  onAddTrip?: (trip: Trip) => void;
  onEditTrip?: (trip: Trip) => void;
  editingTrip?: Trip;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  isMobileFloating?: boolean;
}

export function AddTripDialog({ 
  onAddTrip, 
  onEditTrip,
  editingTrip,
  open: controlledOpen,
  onOpenChange,
  isMobileFloating,
}: AddTripDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [thumbnail, setThumbnail] = useState<string>('');
  const [thumbnailSelected, setThumbnailSelected] = useState(false);

  const isEditing = !!editingTrip;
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
      if (editingTrip) {
        setTitle(editingTrip.title);
        setDestination(editingTrip.destination);
        setStartDate(editingTrip.startDate);
        setEndDate(editingTrip.endDate);
        setThumbnail(editingTrip.thumbnail || '');
        setThumbnailSelected(!!editingTrip.thumbnail);
      } else {
        setTitle('');
        setDestination('');
        setStartDate('');
        setEndDate('');
        setThumbnail('');
        setThumbnailSelected(false);
      }
    }
  }, [editingTrip, open]);

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    
    // 終了日が未設定または開始日より前の場合、終了日を開始日と同じに設定
    if (newStartDate && (!endDate || endDate < newStartDate)) {
      setEndDate(newStartDate);
    }
  };

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setThumbnail(event.target.result as string);
        setThumbnailSelected(true);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveThumbnail = () => {
    setThumbnail('');
    setThumbnailSelected(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !destination || !startDate || !endDate) {
      return;
    }

    const tripData: Trip = {
      id: editingTrip?.id || crypto.randomUUID(),
      title,
      destination,
      startDate,
      endDate,
      thumbnail: thumbnail || undefined,
      itineraries: editingTrip?.itineraries || [],
    };

    if (isEditing && onEditTrip) {
      onEditTrip(tripData);
    } else if (onAddTrip) {
      onAddTrip(tripData);
    }
    
    // リセット
    if (!isEditing) {
      setTitle('');
      setDestination('');
      setStartDate('');
      setEndDate('');
      setThumbnail('');
      setThumbnailSelected(false);
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button className={isMobileFloating ? "gap-2 md:gap-2 fixed bottom-6 right-6 z-50 size-14 rounded-full p-0 shadow-lg md:static md:size-auto md:rounded-md md:px-4 md:py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 text-white" : "gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 text-white"}>
            {isMobileFloating ? (
              <>
                <Pencil className="size-5 md:size-4" />
                <span className="hidden md:inline">新しい旅行を追加</span>
              </>
            ) : (
              <>
                <Plus className="size-4" />
                <span>新しい旅行を追加</span>
              </>
            )}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{isEditing ? '旅行を編集' : '新しい旅行を追加'}</DialogTitle>
            <DialogDescription>
              旅行の基本情報を入力してください
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">旅行名</Label>
              <Input
                id="title"
                placeholder="例：夏休み旅行"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="destination">目的地</Label>
              <Input
                id="destination"
                placeholder="例：京都"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="startDate">開始日</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={handleStartDateChange}
                required
                className="pr-0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDate">終了日</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="pr-0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="thumbnail">サムネイル画像（任意）</Label>
              <div className="flex items-center gap-2">
                <input
                  id="thumbnail"
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('thumbnail')?.click()}
                  className="w-full"
                >
                  <ImageIcon className="size-4 mr-2" />
                  ファイルを選択する
                </Button>
              </div>
              {thumbnail && (
                <div className="relative group mt-2">
                  <img
                    src={thumbnail}
                    alt="サムネイルプレビュー"
                    className="w-full h-40 object-cover rounded border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 size-8"
                    onClick={handleRemoveThumbnail}
                  >
                    <X className="size-4" />
                  </Button>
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