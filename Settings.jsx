const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sun, Moon, Monitor, Globe, LogOut, User, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useSettings } from '@/lib/useSettings';
import DeleteAccountModal from '@/components/chat/DeleteAccountModal';
import { Progress } from '@/components/ui/progress';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ru', label: 'Русский' },
];

const THEMES = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export default function Settings() {
  const navigate = useNavigate();
  const { settings, user, isAuthenticated, updateSettings, getPlan, getMessagesUsed, getLimit, PLAN_LIMITS } = useSettings();
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);

  const theme = settings?.theme || 'system';
  const language = settings?.language || 'en';
  const plan = getPlan();
  const messagesUsed = getMessagesUsed();
  const messageLimit = getLimit();
  const usagePct = Math.min((messagesUsed / messageLimit) * 100, 100);

  return (
    <div className="flex flex-col bg-background" style={{ minHeight: '100dvh', paddingTop: 'env(safe-area-inset-top)' }}>
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm flex-shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="h-10 w-10 rounded-xl"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-heading font-semibold text-lg text-foreground">Settings</h1>
      </header>

      <ScrollArea className="flex-1">
        <div className="max-w-lg mx-auto px-4 py-6 space-y-8"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 2rem)' }}>

          {/* Account */}
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Account</h2>
            <div className="rounded-2xl border border-border bg-card p-4">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-primary font-semibold flex-shrink-0">
                    {user.full_name?.[0]?.toUpperCase() || <User className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{user.full_name || 'User'}</p>
                    <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <span className={cn(
                    "text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0",
                    plan === 'pro'
                      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      : "bg-accent text-accent-foreground"
                  )}>
                    {plan === 'pro' ? '⭐ Pro' : 'Free'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                    <User className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Guest</p>
                    <p className="text-sm text-muted-foreground">500 messages limit</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Appearance */}
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Appearance</h2>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map(({ value, label, Icon }) => (
                <button
                  key={value}
                  onClick={() => updateSettings({ theme: value })}
                  className={cn(
                    "flex flex-col items-center gap-2 py-4 rounded-xl border transition-all",
                    theme === value
                      ? "border-primary bg-accent text-primary"
                      : "border-border bg-card hover:bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Language */}
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> Language
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGES.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => updateSettings({ language: code })}
                  className={cn(
                    "text-left px-4 py-3 rounded-xl text-sm border transition-all",
                    language === code
                      ? "border-primary bg-accent text-accent-foreground font-medium"
                      : "border-border bg-card hover:bg-muted text-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Usage */}
          <section>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Usage this month</h2>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground font-medium">{messagesUsed.toLocaleString()} messages used</span>
                <span className="text-muted-foreground">{messageLimit.toLocaleString()} limit</span>
              </div>
              <Progress value={usagePct} className="h-2.5" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className={cn(usagePct > 85 ? "text-destructive font-medium" : usagePct > 60 ? "text-amber-500" : "text-primary")}>
                  {Math.round(usagePct)}% used
                </span>
                <span>{Math.max(messageLimit - messagesUsed, 0).toLocaleString()} remaining</span>
              </div>
              {plan !== 'pro' && (
                <p className="text-xs text-muted-foreground/70 pt-1">
                  {!isAuthenticated ? "Create a free account for 15,000 messages/month" : "Upgrade to Pro for 25,000 messages/month"}
                </p>
              )}
            </div>
          </section>

          {/* Sign out */}
          {isAuthenticated && (
            <section className="space-y-3 pb-4">
              <Button
                variant="outline"
                className="w-full rounded-xl h-12 text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                onClick={() => db.auth.logout()}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
              <button
                onClick={() => setDeleteAccountOpen(true)}
                className="w-full text-sm text-muted-foreground/60 hover:text-destructive transition-colors py-2"
              >
                Delete Account
              </button>
            </section>
          )}
        </div>
      </ScrollArea>

      <DeleteAccountModal
        isOpen={deleteAccountOpen}
        onClose={() => setDeleteAccountOpen(false)}
      />
    </div>
  );
}