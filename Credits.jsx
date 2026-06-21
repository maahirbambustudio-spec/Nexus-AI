const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Code, Cpu, Palette, Server, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const stackItems = [
  { icon: Server, label: 'Platform', value: 'Built on Base44 — backend, auth, database, and AI integrations', url: 'https://db.com' },
  { icon: Code, label: 'Frontend', value: 'React + Tailwind CSS + shadcn/ui' },
  { icon: Cpu, label: 'AI', value: 'Powered by advanced LLMs via Base44\'s InvokeLLM' },
  { icon: Palette, label: 'Icons', value: 'Lucide React' },
];

export default function Credits() {
  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border bg-card/60 backdrop-blur-sm">
        <Link to="/home" className="min-h-[44px] flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg mx-auto"
        >
          <div className="mb-8">
            <img
              src="https://db.com/logo_v2.svg"
              alt="Base44"
              className="h-10 mx-auto mb-4"
            />
            <h1 className="text-2xl font-display font-bold text-foreground mb-2">How Nova AI Was Built</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Nova AI is a premium chat application created on the Base44 platform, which provides the full backend infrastructure — authentication, database, file storage, and AI integrations — all without writing a single line of server code.
            </p>
          </div>

          <div className="space-y-3 text-left">
            {stackItems.map(({ icon: Icon, label, value, url }) => (
              <div key={label} className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
                <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary transition-colors underline decoration-dotted">
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm text-muted-foreground">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-border">
            <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground text-xs font-medium px-4 py-2 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Created with Base44 — the AI-powered app builder
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}