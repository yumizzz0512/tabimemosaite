import { RouterProvider } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useState, useEffect } from 'react';
import { router } from './routes';
import { getGoogleClientId } from './lib/config';

export default function App() {
  const [clientId, setClientId] = useState<string>('');

  useEffect(() => {
    // ダークモードの初期化
    const savedTheme = localStorage.getItem('theme');
    const isDarkMode = savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // 初回とストレージ変更時にClient IDを読み込む
    const loadClientId = () => {
      const id = getGoogleClientId();
      setClientId(id || 'placeholder-client-id');
    };

    loadClientId();

    // LocalStorage変更を監視
    window.addEventListener('storage', loadClientId);
    return () => window.removeEventListener('storage', loadClientId);
  }, []);

  // Client IDが読み込まれるまで待つ
  if (!clientId) {
    return null;
  }

  return (
    <GoogleOAuthProvider clientId={clientId} key={clientId}>
      <RouterProvider router={router} />
    </GoogleOAuthProvider>
  );
}