import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children, showSkip = true }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      {/* Back / close button */}
      <a
        href="/home"
        className="fixed top-4 left-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-card border border-border shadow-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        aria-label="Go back"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
      </a>
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
        )}
        {showSkip && (
          <div className="text-center mt-4">
            <a href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Continue without signing up →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}