const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import { Sparkles, User, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

export default function SharedChat() {
  const { id } = useParams();
  const [conversation, setConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    db.entities.Conversation.filter({ id })
      .then(results => {
        if (results.length > 0 && results[0].is_public) {
          setConversation(results[0]);
        } else {
          setError('This conversation is not available or has not been made public.');
        }
      })
      .catch(() => setError('Could not load this conversation.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-dvh flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-background gap-4 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-2">
        <Sparkles className="w-7 h-7 text-muted-foreground" />
      </div>
      <p className="text-foreground font-medium">{error}</p>
      <Link to="/" className="text-primary text-sm hover:underline">← Back to Nova AI</Link>
    </div>
  );

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-heading font-semibold text-foreground">Nova AI</span>
          <span className="text-muted-foreground text-sm ml-2 truncate">— {conversation.title}</span>
        </div>
        <Link to="/" className="text-xs text-primary hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3 h-3" /> Open app
        </Link>
      </header>

      {/* Messages */}
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 space-y-6">
        {(conversation.messages || []).map((msg, i) => {
          const isUser = msg.role === 'user';
          return (
            <div key={i} className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
              <div className={cn(
                "flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1",
                isUser ? "bg-primary text-primary-foreground" : "bg-gradient-to-br from-primary/20 to-accent"
              )}>
                {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-primary" />}
              </div>
              <div className={cn("max-w-[82%]", isUser && "flex flex-col items-end")}>
                <div className={cn(isUser ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-md px-4 py-3" : "px-1 py-1")}>
                  {isUser ? (
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <ReactMarkdown className="text-base prose prose-base max-w-none prose-slate dark:prose-invert [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                      {msg.content}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-border py-4 text-center">
        <Link to="/register" className="text-primary text-sm hover:underline font-medium">Start your own conversation with Nova AI →</Link>
      </div>
    </div>
  );
}