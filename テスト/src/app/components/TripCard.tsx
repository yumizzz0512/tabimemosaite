import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Calendar, MapPin, Trash2, Pencil, Image as ImageIcon, MoreVertical } from 'lucide-react';
import { Trip } from '../lib/types';
import { Link } from 'react-router';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

interface TripCardProps {
  trip: Trip;
  onDelete: (id: string) => void;
  onEdit: (trip: Trip) => void;
}

export function TripCard({ trip, onDelete, onEdit }: TripCardProps) {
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

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'yyyy年M月d日', { locale: ja });
    } catch {
      return dateString;
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (confirm(`「${trip.title}」を削除してもよろしいですか？`)) {
      onDelete(trip.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    onEdit(trip);
  };

  return (
    <Link to={`/trip/${trip.id}`} className="block">
      <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden gap-0">
        <div className="w-full h-48 overflow-hidden bg-muted">
          {trip.thumbnail ? (
            <img
              src={trip.thumbnail}
              alt={trip.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="size-16 text-muted-foreground/30" />
            </div>
          )}
        </div>
        <CardHeader className="px-4 py-0 pt-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl">{trip.title}</CardTitle>
              <CardDescription className="flex items-center gap-1 mt-2">
                <MapPin className="size-4" />
                {trip.destination}
              </CardDescription>
            </div>
            <div className="relative" ref={menuRef}>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(!menuOpen);
                }}
              >
                <MoreVertical className="size-4" />
              </Button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                  <button
                    onClick={handleEdit}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 transition-colors"
                  >
                    <Pencil className="size-4" />
                    編集
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="size-4" />
                    削除
                  </button>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-4" />
            <span>
              {formatDate(trip.startDate)} 〜 {formatDate(trip.endDate)}
            </span>
          </div>
          <div className="mt-2 text-sm text-muted-foreground">
            {trip.itineraries.length}件の予定
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}