import { useState, useEffect } from 'react';
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import { Button } from './ui/button';
import { LogIn, LogOut, Loader2, AlertCircle } from 'lucide-react';
import { saveGoogleUser, getGoogleUser, clearGoogleUser, clearSavedPlacesCache, GoogleUser } from '../lib/googleAuth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getGoogleClientId } from '../lib/config';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface GoogleAuthButtonProps {
  onAuthChange?: (user: GoogleUser | null) => void;
}

export function GoogleAuthButton({ onAuthChange }: GoogleAuthButtonProps) {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState<string>('');

  useEffect(() => {
    // Client IDの読み込み
    const loadClientId = () => {
      const id = getGoogleClientId();
      setClientId(id);
    };

    loadClientId();

    // ページ読み込み時に保存されたユーザー情報を読み込む
    const savedUser = getGoogleUser();
    if (savedUser) {
      setUser(savedUser);
      onAuthChange?.(savedUser);
    }

    // LocalStorage変更を監視（設定画面での変更を検知）
    window.addEventListener('storage', loadClientId);
    return () => window.removeEventListener('storage', loadClientId);
  }, []);

  const hasValidClientId = clientId && clientId !== 'placeholder-client-id' && clientId.length > 0;

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // ユーザー情報を取得
        const userInfoResponse = await fetch(
          'https://www.googleapis.com/oauth2/v3/userinfo',
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );

        if (!userInfoResponse.ok) {
          throw new Error('Failed to fetch user info');
        }

        const userInfo = await userInfoResponse.json();
        
        const googleUser: GoogleUser = {
          email: userInfo.email,
          name: userInfo.name,
          picture: userInfo.picture,
          accessToken: tokenResponse.access_token,
        };

        saveGoogleUser(googleUser);
        setUser(googleUser);
        onAuthChange?.(googleUser);
      } catch (error) {
        console.error('Error during login:', error);
      } finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error('Login failed:', error);
      setLoading(false);
    },
    scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
  });

  const logout = () => {
    googleLogout();
    clearGoogleUser();
    clearSavedPlacesCache();
    setUser(null);
    onAuthChange?.(null);
  };

  const handleLogin = () => {
    if (!hasValidClientId) {
      alert('Google OAuth Client IDを設定してください。\n設定画面からClient IDを入力してください。');
      return;
    }
    login();
  };

  if (loading) {
    return (
      <Button disabled variant="outline">
        <Loader2 className="size-4 mr-2 animate-spin" />
        ログイン中...
      </Button>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Avatar className="size-8">
          <AvatarImage src={user.picture} alt={user.name} />
          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
        <Button onClick={logout} variant="outline" size="sm">
          <LogOut className="size-4 mr-2" />
          ログアウト
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={handleLogin} variant="outline" disabled={!hasValidClientId}>
      <LogIn className="size-4 mr-2" />
      Googleでログイン
    </Button>
  );
}