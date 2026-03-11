import { useState, useEffect } from 'react';
import { Plane, Map, List, ArrowDownWideNarrow, ArrowUpNarrowWide, Luggage } from 'lucide-react';
import { TripCard } from '../components/TripCard';
import { AddTripDialog } from '../components/AddTripDialog';
import { SettingsDialog } from '../components/SettingsDialog';
import { TripMap } from '../components/TripMap';
import { Trip } from '../lib/types';
import { getTrips, addTrip, deleteTrip, updateTrip } from '../lib/storage';
import { cn } from '../components/ui/utils';

export default function Home() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>(undefined);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  useEffect(() => {
    setTrips(getTrips());
  }, []);

  const handleAddTrip = (trip: Trip) => {
    addTrip(trip);
    setTrips(getTrips());
  };

  const handleEditTrip = (trip: Trip) => {
    updateTrip(trip);
    setTrips(getTrips());
    setEditingTrip(undefined);
    setEditDialogOpen(false);
  };

  const handleDeleteTrip = (id: string) => {
    deleteTrip(id);
    setTrips(getTrips());
  };

  const handleStartEdit = (trip: Trip) => {
    setEditingTrip(trip);
    setEditDialogOpen(true);
  };

  const handleEditDialogChange = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditingTrip(undefined);
    }
  };

  // 旅行を年ごとにグループ化
  const tripsByYear = trips.reduce((acc, trip) => {
    const year = new Date(trip.startDate).getFullYear().toString();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(trip);
    return acc;
  }, {} as Record<string, Trip[]>);

  // 年を降順でソート
  const years = Object.keys(tripsByYear).sort((a, b) => parseInt(b) - parseInt(a));

  // 旅行をソート
  const sortTrips = (tripsToSort: Trip[]) => {
    return [...tripsToSort].sort((a, b) => {
      const dateA = new Date(a.startDate).getTime();
      const dateB = new Date(b.startDate).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="relative">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="planeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="50%" stopColor="#9333ea" />
                    <stop offset="100%" stopColor="#db2777" />
                  </linearGradient>
                </defs>
                <Plane className="size-12" style={{ stroke: 'url(#planeGradient)' }} />
              </svg>
            </div>
            <h1 className="text-3xl text-foreground">旅めも</h1>
          </div>
          <div className="flex items-center gap-2">
            <SettingsDialog />
            <div className="hidden md:block">
              <AddTripDialog onAddTrip={handleAddTrip} />
            </div>
          </div>
        </div>

        {/* モバイル用のフローティングボタン */}
        <div className="md:hidden">
          <AddTripDialog onAddTrip={handleAddTrip} isMobileFloating />
        </div>

        {/* 編集用のダイアログ */}
        <AddTripDialog
          onEditTrip={handleEditTrip}
          editingTrip={editingTrip}
          open={editDialogOpen}
          onOpenChange={handleEditDialogChange}
        />

        {trips.length === 0 ? (
          <div className="text-center py-16">
            <Plane className="size-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl text-muted-foreground mb-2">
              まだ旅行が登録されていません
            </h2>
            <p className="text-muted-foreground">
              「新しい旅行を追加」ボタンから最初の旅行を追加しましょう
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto pb-4 -mx-4 px-4 mb-0">
              <div className="flex gap-2 min-w-max">
                <button
                  onClick={() => setSelectedYear('all')}
                  className={cn(
                    "px-4 py-2 rounded-lg border transition-colors whitespace-nowrap",
                    selectedYear === 'all'
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-md"
                      : "bg-card border-border hover:bg-accent"
                  )}
                >
                  すべて
                </button>
                {years.map((year) => (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className={cn(
                      "px-4 py-2 rounded-lg border transition-colors whitespace-nowrap",
                      selectedYear === year
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-md"
                        : "bg-card border-border hover:bg-accent"
                    )}
                  >
                    {year}年
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between mb-4 gap-4">
              <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "flex items-center justify-center p-2 rounded-md transition-all",
                    viewMode === 'list'
                      ? "bg-background shadow-sm"
                      : "hover:bg-background/50"
                  )}
                  title="リスト表示"
                >
                  <List className="size-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={cn(
                    "flex items-center justify-center p-2 rounded-md transition-all",
                    viewMode === 'map'
                      ? "bg-background shadow-sm"
                      : "hover:bg-background/50"
                  )}
                  title="地図表示"
                >
                  <Map className="size-4" />
                </button>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">
                  {selectedYear === 'all' 
                    ? `${trips.length}件の旅行`
                    : `${tripsByYear[selectedYear]?.length || 0}件の旅行`
                  }
                </div>
                
                {viewMode === 'list' && (
                  <button
                    onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
                    className="flex items-center justify-center p-2 rounded-lg border border-border bg-card hover:bg-accent transition-colors"
                    title={sortOrder === 'newest' ? '最新順' : '古い順'}
                  >
                    {sortOrder === 'newest' ? (
                      <ArrowDownWideNarrow className="size-4" />
                    ) : (
                      <ArrowUpNarrowWide className="size-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {viewMode === 'list' ? (
              <>
                {selectedYear === 'all' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sortTrips(trips).map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onDelete={handleDeleteTrip}
                        onEdit={handleStartEdit}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sortTrips(tripsByYear[selectedYear] || []).map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onDelete={handleDeleteTrip}
                        onEdit={handleStartEdit}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <TripMap trips={trips} selectedYear={selectedYear} />
            )}
          </>
        )}
      </div>
    </div>
  );
}