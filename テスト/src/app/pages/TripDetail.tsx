import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { ArrowLeft, Calendar, MapPin, Image as ImageIcon } from 'lucide-react';
import { ItineraryItem } from '../components/ItineraryItem';
import { AddItineraryDialog } from '../components/AddItineraryDialog';
import { Trip, Itinerary } from '../lib/types';
import { getTrips, updateTrip } from '../lib/storage';
import { format, eachDayOfInterval } from 'date-fns';
import { ja } from 'date-fns/locale';
import { cn } from '../components/ui/utils';

export default function TripDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [editingItinerary, setEditingItinerary] = useState<Itinerary | undefined>(undefined);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  useEffect(() => {
    const trips = getTrips();
    const foundTrip = trips.find((t) => t.id === id);
    if (foundTrip) {
      setTrip(foundTrip);
      // デフォルトで最初の日付を選択
      setSelectedDate(foundTrip.startDate);
    } else {
      navigate('/');
    }
  }, [id, navigate]);

  const handleAddItinerary = (itinerary: Itinerary) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      itineraries: [...trip.itineraries, itinerary],
    };

    updateTrip(updatedTrip);
    setTrip(updatedTrip);
  };

  const handleEditItinerary = (updatedItinerary: Itinerary) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      itineraries: trip.itineraries.map(i => 
        i.id === updatedItinerary.id ? updatedItinerary : i
      ),
    };

    updateTrip(updatedTrip);
    setTrip(updatedTrip);
    setEditingItinerary(undefined);
    setEditDialogOpen(false);
  };

  const handleDeleteItinerary = (itineraryId: string) => {
    if (!trip) return;

    const updatedTrip = {
      ...trip,
      itineraries: trip.itineraries.filter((i) => i.id !== itineraryId),
    };

    updateTrip(updatedTrip);
    setTrip(updatedTrip);
  };

  const handleStartEdit = (itinerary: Itinerary) => {
    setEditingItinerary(itinerary);
    setEditDialogOpen(true);
  };

  const handleEditDialogChange = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditingItinerary(undefined);
    }
  };

  if (!trip) {
    return null;
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'yyyy年M月d日(E)', { locale: ja });
    } catch {
      return dateString;
    }
  };

  const formatTabLabel = (dateString: string) => {
    try {
      return format(new Date(dateString), 'M/d(E)', { locale: ja });
    } catch {
      return dateString;
    }
  };

  // 開始日から終了日までの日付リストを生成
  const dateRange = eachDayOfInterval({
    start: new Date(trip.startDate),
    end: new Date(trip.endDate),
  });

  const dateStrings = dateRange.map(date => format(date, 'yyyy-MM-dd'));

  // 日付ごとに予定をグループ化
  const getItinerariesForDate = (date: string) => {
    return trip.itineraries
      .filter(itinerary => itinerary.date === date)
      .sort((a, b) => {
        if (a.time && b.time) return a.time.localeCompare(b.time);
        if (a.time) return -1;
        if (b.time) return 1;
        return 0;
      });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full h-48 md:h-64 overflow-hidden relative bg-muted">
        {trip.thumbnail ? (
          <img
            src={trip.thumbnail}
            alt={trip.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="size-24 text-muted-foreground/30" />
          </div>
        )}
      </div>
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="size-4" />
            戻る
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-2xl mb-4">{trip.title}</h1>
          <div className="flex flex-col gap-2 text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="size-4" />
              <span>{trip.destination}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="size-4" />
              <span>
                {formatDate(trip.startDate)} 〜 {formatDate(trip.endDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl">スケジュール</h2>
          <AddItineraryDialog
            onAddItinerary={handleAddItinerary}
            defaultDate={selectedDate}
            minDate={trip.startDate}
            maxDate={trip.endDate}
          />
        </div>

        {/* 編集用のダイアログ */}
        <AddItineraryDialog
          onEditItinerary={handleEditItinerary}
          editingItinerary={editingItinerary}
          open={editDialogOpen}
          onOpenChange={handleEditDialogChange}
          minDate={trip.startDate}
          maxDate={trip.endDate}
        />

        <Tabs value={selectedDate} onValueChange={setSelectedDate}>
          <div className="overflow-x-auto pb-2 -mx-4 px-4">
            <div className="flex gap-2 min-w-max">
              {dateStrings.map((date, index) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={cn(
                    "px-4 py-2 rounded-lg border transition-colors whitespace-nowrap",
                    selectedDate === date
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-md"
                      : "bg-card border-border hover:bg-accent"
                  )}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-medium">
                      {index === 0 ? '1日目' : index === dateStrings.length - 1 ? '最終日' : `${index + 1}日目`}
                    </span>
                    <span className="text-xs opacity-80">{formatTabLabel(date)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {dateStrings.map((date) => {
            const itineraries = getItinerariesForDate(date);
            
            return (
              <TabsContent key={date} value={date} className="pt-0">
                {itineraries.length === 0 ? (
                  <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Calendar className="size-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      この日の予定はまだ登録されていません
                    </p>
                    <p className="text-sm text-muted-foreground">
                      「予定を追加」ボタンから予定を追加しましょう
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {itineraries.map((itinerary, index) => {
                      const prevItinerary = index > 0 ? itineraries[index - 1] : null;
                      const shouldShowTime = !prevItinerary || prevItinerary.time !== itinerary.time;
                      
                      return (
                        <ItineraryItem
                          key={itinerary.id}
                          itinerary={itinerary}
                          onDelete={handleDeleteItinerary}
                          onEdit={handleStartEdit}
                          isFirst={index === 0}
                          isLast={index === itineraries.length - 1}
                          hasPrevTime={index > 0 && !!itineraries[index - 1].time}
                          hasNextTime={index < itineraries.length - 1 && !!itineraries[index + 1].time}
                          shouldShowTime={shouldShowTime}
                        />
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
  );
}