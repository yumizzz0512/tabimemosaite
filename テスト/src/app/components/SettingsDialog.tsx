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
import { Settings, Moon, Sun } from 'lucide-react';
import { Separator } from './ui/separator';
import {
  getGoogleMapsApiKey,
  setGoogleMapsApiKey,
  getGoogleClientId,
  setGoogleClientId,
} from '../lib/config';
import { GoogleAuthButton } from './GoogleAuthButton';
import { Switch } from './ui/switch';

export function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [clientId, setClientId] = useState('');
  const [isDark, setIsDark] = useState(false);

  const currentOrigin = window.location.origin;

  useEffect(() => {
    if (open) {
      setApiKey(getGoogleMapsApiKey());
      setClientId(getGoogleClientId());
      
      // テーマの状態を取得
      const savedTheme = localStorage.getItem('theme');
      const isDarkMode = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      setIsDark(isDarkMode);
    }
  }, [open]);

  const toggleTheme = (checked: boolean) => {
    setIsDark(checked);
    
    if (checked) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleMapsApiKey(apiKey);
    setGoogleClientId(clientId);
    
    // カスタムイベントを発行してアプリ全体に設定変更を通知
    window.dispatchEvent(new Event('storage'));
    
    setOpen(false);
    // ページをリロードしてAPIキーとClient IDを反映
    window.location.reload();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>設定</DialogTitle>
            <DialogDescription>
              アプリケーションの設定を変更します
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Googleアカウント連携</Label>
              <GoogleAuthButton />
              <p className="text-sm text-muted-foreground">
                Googleアカウントと連携すると、Google マップの保存済みリストから場所を選択できます。
                <br />
                ※ 連携するには下記のGoogle OAuth Client IDの設定が必要です。
              </p>
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label htmlFor="google-client-id">Google OAuth Client ID</Label>
              <Input
                id="google-client-id"
                type="text"
                placeholder="YOUR_CLIENT_ID.apps.googleusercontent.com"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              />
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label htmlFor="google-maps-api-key">Google Maps API キー</Label>
              <Input
                id="google-maps-api-key"
                type="text"
                placeholder="YOUR_API_KEY_HERE"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>ダークモード</Label>
                <p className="text-sm text-muted-foreground">
                  {isDark ? 'ダークテーマ' : 'ライトテーマ'}を使用中
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isDark ? (
                  <Moon className="size-4 text-muted-foreground" />
                ) : (
                  <Sun className="size-4 text-muted-foreground" />
                )}
                <Switch
                  checked={isDark}
                  onCheckedChange={toggleTheme}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}