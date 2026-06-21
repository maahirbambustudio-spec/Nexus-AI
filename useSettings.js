const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useState, useEffect, useCallback } from 'react';

const PLAN_LIMITS = {
  guest: 500,
  free: 15000,
  pro: 25000,
};

// Guest usage stored in localStorage
const GUEST_KEY = 'nova_guest_msgs';

// Accounts with unlimited Pro access for testing
const UNLIMITED_EMAILS = ['maahirpatel_64@gmail.com'];

export function useSettings() {
  const [settings, setSettings] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    const authed = await db.auth.isAuthenticated();
    setIsAuthenticated(authed);

    if (authed) {
      const me = await db.auth.me();
      setUser(me);
      const existing = await db.entities.UserSettings.filter({ created_by_id: me.id });
      if (existing.length > 0) {
        setSettings(existing[0]);
      } else {
        const created = await db.entities.UserSettings.create({
          theme: 'system', language: 'en', plan: 'free', messages_used: 0,
        });
        setSettings(created);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Apply theme whenever settings change
  useEffect(() => {
    const theme = settings?.theme || 'system';
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // system
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) root.classList.add('dark');
      else root.classList.remove('dark');
    }
  }, [settings?.theme]);

  const updateSettings = useCallback(async (patch) => {
    if (!settings) return;
    const updated = await db.entities.UserSettings.update(settings.id, patch);
    setSettings(updated);
  }, [settings]);

  const getMessagesUsed = useCallback(() => {
    if (!isAuthenticated) {
      return parseInt(localStorage.getItem(GUEST_KEY) || '0', 10);
    }
    return settings?.messages_used || 0;
  }, [isAuthenticated, settings]);

  const isUnlimited = useCallback(() => {
    return !!user?.email && UNLIMITED_EMAILS.includes(user.email);
  }, [user]);

  const getLimit = useCallback(() => {
    if (!isAuthenticated) return PLAN_LIMITS.guest;
    if (isUnlimited()) return Infinity;
    return settings?.plan === 'pro' ? PLAN_LIMITS.pro : PLAN_LIMITS.free;
  }, [isAuthenticated, settings, isUnlimited]);

  const getPlan = useCallback(() => {
    if (!isAuthenticated) return 'guest';
    if (isUnlimited()) return 'pro';
    return settings?.plan || 'free';
  }, [isAuthenticated, settings, isUnlimited]);

  const canSendMessage = useCallback(() => {
    if (isUnlimited()) return true;
    return getMessagesUsed() < getLimit();
  }, [getMessagesUsed, getLimit, isUnlimited]);

  const incrementUsage = useCallback(async () => {
    if (!isAuthenticated) {
      const cur = parseInt(localStorage.getItem(GUEST_KEY) || '0', 10);
      localStorage.setItem(GUEST_KEY, String(cur + 1));
    } else if (settings) {
      const newCount = (settings.messages_used || 0) + 1;
      setSettings(prev => ({ ...prev, messages_used: newCount }));
      await db.entities.UserSettings.update(settings.id, { messages_used: newCount });
    }
  }, [isAuthenticated, settings]);

  const upgradeToPro = useCallback(async () => {
    if (settings) {
      await updateSettings({ plan: 'pro' });
    }
  }, [settings, updateSettings]);

  return {
    settings,
    user,
    isLoading,
    isAuthenticated,
    updateSettings,
    getMessagesUsed,
    getLimit,
    getPlan,
    canSendMessage,
    incrementUsage,
    upgradeToPro,
    reload: load,
    PLAN_LIMITS,
  };
}