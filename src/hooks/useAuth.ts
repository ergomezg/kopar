import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type AuthView = 'welcome' | 'onboarding' | 'login' | 'signup' | 'authenticated';

export function useAuth() {
  const [authView, setAuthView] = useState<AuthView>(() => {
    const savedStatus = localStorage.getItem('splithome_auth_status');
    return savedStatus === 'authenticated' ? 'authenticated' : 'welcome';
  });

  const [authUserId, setAuthUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const userId = data.session?.user?.id ?? null;
        setAuthUserId(userId);
        if (userId) {
          localStorage.setItem('splithome_auth_status', 'authenticated');
          setAuthView('authenticated');
        }
      })
      .catch((err) => console.error('Error recuperando sesión de Supabase:', err));

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      const userId = session?.user?.id ?? null;
      setAuthUserId(userId);
      if (userId) {
        localStorage.setItem('splithome_auth_status', 'authenticated');
        setAuthView('authenticated');
      } else if (event === 'SIGNED_OUT') {
        localStorage.setItem('splithome_auth_status', 'logged_out');
        setAuthView('welcome');
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const isCloudSession = Boolean(isSupabaseConfigured && authUserId);

  const markAuthenticated = () => {
    localStorage.setItem('splithome_auth_status', 'authenticated');
    setAuthView('authenticated');
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!isSupabaseConfigured) return { error: new Error('Supabase no configurado') };
    return supabase.auth.signInWithPassword({ email, password });
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    if (!isSupabaseConfigured) return { error: new Error('Supabase no configurado') };
    return supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
  };

  const handleLogout = () => {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch((err) => console.error('Error al cerrar sesión en Supabase:', err));
    }
    setAuthUserId(null);
    localStorage.setItem('splithome_auth_status', 'logged_out');
    setAuthView('welcome');
  };

  const handleContinueAsGuest = () => {
    markAuthenticated();
  };

  const resetAuth = () => {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch((err) => console.error(err));
    }
    setAuthUserId(null);
    setAuthView('welcome');
  };

  return {
    authView,
    setAuthView,
    authUserId,
    isCloudSession,
    markAuthenticated,
    signInWithEmail,
    signUpWithEmail,
    handleLogout,
    handleContinueAsGuest,
    resetAuth,
  };
}
