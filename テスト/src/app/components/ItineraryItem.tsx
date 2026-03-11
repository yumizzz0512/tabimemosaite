import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Clock, Trash2, StickyNote, Pencil, MapPin, ExternalLink, MoreVertical } from 'lucide-react';
import { Itinerary, Location } from '../lib/types';
import { ImageViewerDialog } from './ImageViewerDialog';

interface ItineraryItemProps {
  itinerary: Itinerary;
  onDelete: (id: string) => void;
  onEdit: (itinerary: Itinerary) => void;
  isFirst?: boolean;
  isLast?: boolean;
  hasPrevTime?: boolean;
  hasNextTime?: boolean;
  shouldShowTime?: boolean;
}

export function ItineraryItem({ itinerary, onDelete, onEdit, isFirst, isLast, hasPrevTime, hasNextTime, shouldShowTime = true }: ItineraryItemProps) {
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleDelete = () => {
    setMenuOpen(false);
    if (confirm('この予定を削除してもよろしいですか？')) {
      onDelete(itinerary.id);
    }
  };

  const handleEdit = () => {
    setMenuOpen(false);
    onEdit(itinerary);
  };

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setImageViewerOpen(true);
  };

  // 下位互換性: locationとlocationsを統合
  const displayLocations = itinerary.locations || (itinerary.location ? [itinerary.location] : []);

  return (
    <>
      <div className="flex gap-0 relative">
        {/* 時間表示 - カードの外に配置 */}
        <div className="flex-shrink-0 w-16 pt-1 relative">
          {shouldShowTime && itinerary.time && (
            <div className="text-lg font-semibold text-foreground">
              {itinerary.time}
            </div>
          )}
        </div>
        
        {/* カードコンテンツ */}
        <div className="flex-1">
          <Card>
            <CardContent className="py-1 px-4">
              <div className="flex gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium mt-1">{itinerary.activity}</div>
                  {displayLocations.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {displayLocations.map((location, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <MapPin className="size-4 flex-shrink-0 text-muted-foreground" />
                          {location.mapUrl ? (
                            <a
                              href={location.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-primary hover:underline inline-flex items-center gap-1"
                            >
                              {location.name}
                              <ExternalLink className="size-3" />
                            </a>
                          ) : (
                            <span className="font-medium text-foreground">{location.name}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {itinerary.notes && (
                    <div className="flex gap-2 mt-2 text-sm text-muted-foreground">
                      <StickyNote className="size-4 flex-shrink-0 mt-0.5" />
                      <div className="break-words">{itinerary.notes}</div>
                    </div>
                  )}
                  {itinerary.images && itinerary.images.length > 0 && (
                    <div className="mt-3 -mb-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {itinerary.images.map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`${itinerary.activity} - 画像 ${index + 1}`}
                          className="w-full aspect-[4/3] object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => handleImageClick(index)}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex-shrink-0 flex gap-1 -mr-2 -mt-1">
                  <div className="relative" ref={menuRef}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-transparent"
                      onClick={() => setMenuOpen(!menuOpen)}
                    >
                      <MoreVertical className="size-4" />
                    </Button>
                    {menuOpen && (
                      <div className="absolute right-0 top-8 w-40 bg-popover rounded-md shadow-lg border border-border py-1 z-50">
                        <button
                          onClick={handleEdit}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors"
                        >
                          <Pencil className="size-4" />
                          編集
                        </button>
                        <button
                          onClick={handleDelete}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                        >
                          <Trash2 className="size-4" />
                          削除
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {itinerary.images && itinerary.images.length > 0 && (
        <ImageViewerDialog
          images={itinerary.images}
          initialIndex={selectedImageIndex}
          open={imageViewerOpen}
          onOpenChange={setImageViewerOpen}
        />
      )}
    </>
  );
}