import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { PlacesAutocomplete } from './PlacesAutocomplete';
import { SavedPlacesList } from './SavedPlacesList';
import { Location } from '../lib/types';
import { getGoogleUser } from '../lib/googleAuth';

interface PlacesAutocompleteWithSavedProps {
  value?: Location;
  onChange: (place: Location | undefined) => void;
  apiKey?: string;
}

export function PlacesAutocompleteWithSaved({
  value,
  onChange,
  apiKey,
}: PlacesAutocompleteWithSavedProps) {
  const [activeTab, setActiveTab] = useState<string>('search');
  const user = getGoogleUser();

  const handleSavedPlaceSelect = (place: Location) => {
    onChange(place);
    // 選択後、検索タブに切り替える（オプション）
    // setActiveTab('search');
  };

  // ログインしていない場合は通常の検索のみ
  if (!user) {
    return <PlacesAutocomplete value={value} onChange={onChange} apiKey={apiKey} />;
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-2 mb-2">
        <TabsTrigger value="search">検索</TabsTrigger>
        <TabsTrigger value="saved">保存済み</TabsTrigger>
      </TabsList>
      <TabsContent value="search" className="mt-0">
        <PlacesAutocomplete value={value} onChange={onChange} apiKey={apiKey} />
      </TabsContent>
      <TabsContent value="saved" className="mt-0">
        <SavedPlacesList
          onSelectPlace={handleSavedPlaceSelect}
          selectedPlaceId={value?.placeId}
        />
      </TabsContent>
    </Tabs>
  );
}
