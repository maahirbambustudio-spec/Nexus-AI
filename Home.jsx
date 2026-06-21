import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MessageCircle, Zap, Shield, Globe, ArrowRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: Zap, title: 'Lightning Fast', desc: 'Get instant answers powered by cutting-edge AI.' },
  { icon: Shield, title: 'Private & Secure', desc: 'Your conversations are yours alone.' },
  { icon: Globe, title: 'Multilingual', desc: 'Chat in English, Spanish, French, and 9 more languages.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col select-none" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {/* Nav */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-heading font-bold text-lg text-foreground">Nova AI</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="min-h-[44px] px-4 flex items-center text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="min-h-[44px] px-4 flex items-center bg-primary text-primary-foreground text-sm font-medium rounded-xl hover:bg-primary/90 transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground text-xs font-semibold px-3 py-1.5 rounded-full border border-primary/20 mb-6">
            <Sparkles className="w-3.5 h-3.5" /> AI-Powered Chat Assistant
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground mb-5 leading-tight">
            Meet <span className="text-primary">Nova AI</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            Your intelligent assistant for coding, writing, research, and everything in between. Start chatting — no setup needed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="min-h-[52px] px-8 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold rounded-2xl text-base hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="min-h-[52px] px-8 flex items-center justify-center gap-2 border border-border text-foreground font-semibold rounded-2xl text-base hover:bg-muted transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Sign In
            </Link>
          </div>
          <Link
            to="/"
            className="mt-4 inline-block text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            Continue without signing up →
          </Link>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 w-full max-w-3xl"
        >
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-5 rounded-2xl border border-border bg-card text-left">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </motion.div>
      </main>

      <footer className="text-center py-6 text-xs text-muted-foreground border-t border-border">
        <p>© 2026 Nova AI · All rights reserved</p>
        <Link
          to="/credits"
          className="inline-flex items-center gap-1 mt-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
        >
          <Info className="w-3 h-3" /> Credits
        </Link>
      </footer>
    </div>
  );
}