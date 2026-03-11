import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-8">
          ページが見つかりません
        </p>
        <Button onClick={() => navigate('/')} className="gap-2">
          <Home className="size-4" />
          ホームに戻る
        </Button>
      </div>
    </div>
  );
}