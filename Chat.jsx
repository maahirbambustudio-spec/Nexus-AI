const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useRef, useEffect, useCallback } from 'react';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Menu, Sparkles, Link2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import WelcomeScreen from '@/components/chat/WelcomeScreen';
import MessageBubble from '@/components/chat/MessageBubble';
import ChatInput from '@/components/chat/ChatInput';
import ThinkingIndicator from '@/components/chat/ThinkingIndicator';
import Sidebar from '@/components/chat/Sidebar';
import UsageLimitModal from '@/components/chat/UsageLimitModal';
import DeleteAllModal from '@/components/chat/DeleteAllModal';
import InviteModal from '@/components/chat/InviteModal';
import { useSettings } from '@/lib/useSettings';
import BottomNav from '@/components/chat/BottomNav';
import jsPDF from 'jspdf';

const LANG_PROMPTS = {
  en: 'Respond in English.',
  es: 'Responde en español.',
  fr: 'Réponds en français.',
  de: 'Antworte auf Deutsch.',
  it: 'Rispondi in italiano.',
  pt: 'Responda em português.',
  zh: '用中文回复。',
  ja: '日本語で答えてください。',
  ko: '한국어로 대답하세요.',
  ar: 'أجب باللغة العربية.',
  hi: 'हिंदी में उत्तर दें।',
  ru: 'Отвечай на русском.',
};

// Extract URLs from a string
const extractUrls = (text) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.match(urlRegex) || [];
};

export default function Chat() {
  const navigate = useNavigate();
  const [activeConvId, setActiveConvId] = useState(null);
  const [localMessages, setLocalMessages] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [deleteAllModalOpen, setDeleteAllModalOpen] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteConversations, setInviteConversations] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const [shareCopied, setShareCopied] = useState(false);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'history') { setSidebarOpen(true); }
    if (tab === 'settings') { navigate('/settings'); }
    if (tab === 'chat') { setSidebarOpen(false); }
  };
  const scrollRef = useRef(null);
  const queryClient = useQueryClient();

  const {
    settings,
    user,
    isLoading: settingsLoading,
    isAuthenticated,
    getMessagesUsed,
    getLimit,
    getPlan,
    canSendMessage,
    incrementUsage,
    upgradeToPro,
  } = useSettings();

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: () => isAuthenticated && user?.id
      ? db.entities.Conversation.filter({ created_by_id: user.id }, '-updated_date', 50)
      : [],
    enabled: !settingsLoading && (!isAuthenticated || !!user?.id),
  });

  const activeConversation = conversations.find(c => c.id === activeConvId);

  useEffect(() => {
    if (activeConversation) {
      setLocalMessages(activeConversation.messages || []);
    } else {
      setLocalMessages([]);
    }
  }, [activeConvId, activeConversation]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      if (scrollRef.current) {
        const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) viewport.scrollTop = viewport.scrollHeight;
      }
    }, 50);
  }, []);

  useEffect(() => { scrollToBottom(); }, [localMessages, isThinking, scrollToBottom]);

  const createConv = useMutation({
    mutationFn: (data) => db.entities.Conversation.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['conversations'] }),
  });

  const updateConv = useMutation({
    mutationFn: ({ id, data }) => db.entities.Conversation.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['conversations'] }),
  });

  const deleteConv = useMutation({
    mutationFn: (id) => db.entities.Conversation.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['conversations'] }),
  });

  const handleSend = async (content, attachments = []) => {
    if (!canSendMessage()) {
      setLimitModalOpen(true);
      return;
    }

    const userMsg = {
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    const updatedMessages = [...localMessages, userMsg];
    setLocalMessages(updatedMessages);
    setIsThinking(true);
    setInputValue('');

    await incrementUsage();

    let convId = activeConvId;

    if (!convId && isAuthenticated) {
      const title = content.length > 50 ? content.slice(0, 50) + '...' : content;
      const newConv = await createConv.mutateAsync({ title, messages: updatedMessages });
      convId = newConv.id;
      setActiveConvId(convId);
    } else if (convId) {
      await updateConv.mutateAsync({ id: convId, data: { messages: updatedMessages } });
    }

    const langInstruction = LANG_PROMPTS[settings?.language || 'en'] || '';
    const contextPrompt = updatedMessages
      .slice(-10)
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n');

    // Detect URLs and image URLs in the message
    const urls = extractUrls(content);
    const imageUrls = attachments.filter(a => a.type?.startsWith('image/')).map(a => a.url);
    const fileUrls = [
      ...imageUrls,
      ...attachments.filter(a => a.type === 'application/pdf').map(a => a.url),
    ];

    // Detect if user is asking for an image
    const imageRequestRegex = /\b(show|find|get|display|generate|create|make|draw|picture|image|photo|pic)\b/i;
    const isImageRequest = imageRequestRegex.test(content);

    let generatedImageUrl = null;
    if (isImageRequest) {
      // Try to generate or find an image via the AI image integration
      const imgResult = await db.integrations.Core.GenerateImage({
        prompt: content,
      });
      generatedImageUrl = imgResult?.url || null;
    }

    const prompt = `You are a helpful, knowledgeable AI assistant. You speak like a real person — naturally, clearly, and without robotic filler. Answer the user's question accurately. Use markdown formatting when it helps (code blocks, lists, bold, headings).${isImageRequest && generatedImageUrl ? `\n\nAn image has already been generated for this request and will be shown to the user. Reference it naturally in your response but do NOT include any markdown image syntax — the image is already displayed separately.` : ''} Be direct and conversational. ${langInstruction}${urls.length > 0 ? `\n\nThe user included these URLs: ${urls.join(', ')}. Read and summarize or use their content if relevant.` : ''}\n\nConversation context:\n${contextPrompt}\n\nRespond to the last user message.`;

    const res = await db.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: urls.length > 0 || true,
      file_urls: fileUrls.length > 0 ? fileUrls : undefined,
    });

    // Prepend the generated image to the response if we have one
    const finalContent = generatedImageUrl
      ? `![Generated image](${generatedImageUrl})\n\n${res}`
      : res;

    const assistantMsg = { role: 'assistant', content: finalContent, timestamp: new Date().toISOString() };
    const finalMessages = [...updatedMessages, assistantMsg];
    setLocalMessages(finalMessages);
    setIsThinking(false);

    if (convId) {
      await updateConv.mutateAsync({ id: convId, data: { messages: finalMessages } });
    }
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    setLocalMessages([]);
    setInputValue('');
  };

  const handleDeleteConv = async (id) => {
    await deleteConv.mutateAsync(id);
    if (activeConvId === id) handleNewChat();
  };

  const handleDeleteSelected = async (ids) => {
    for (const id of ids) {
      await deleteConv.mutateAsync(id);
      if (activeConvId === id) handleNewChat();
    }
  };

  const handleInviteSelected = (convs) => {
    setInviteConversations(convs);
    setInviteModalOpen(true);
  };

  const handleDeleteAll = async () => {
    setIsDeletingAll(true);
    for (const conv of conversations) {
      await deleteConv.mutateAsync(conv.id);
    }
    handleNewChat();
    setIsDeletingAll(false);
    setDeleteAllModalOpen(false);
  };

  const handleShareConv = async (convId) => {
    const conv = conversations.find(c => c.id === convId);
    if (!conv) return;
    // Mark as public
    await updateConv.mutateAsync({ id: convId, data: { is_public: true } });
    const link = `${window.location.origin}/shared/${convId}`;
    await navigator.clipboard.writeText(link);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const handleExportConv = (convId, format) => {
    const conv = conversations.find(c => c.id === convId);
    if (!conv) return;
    const messages = conv.messages || [];
    const title = conv.title || 'conversation';

    if (format === 'text') {
      const text = messages.map(m => `[${m.role === 'user' ? 'You' : 'Nova AI'}]\n${m.content}`).join('\n\n---\n\n');
      const blob = new Blob([text], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${title}.txt`;
      a.click();
    } else if (format === 'pdf') {
      const doc = new jsPDF();
      let y = 20;
      doc.setFontSize(14);
      doc.text(title, 14, y);
      y += 10;
      doc.setFontSize(10);
      messages.forEach(m => {
        const label = m.role === 'user' ? 'You' : 'Nova AI';
        doc.setFont(undefined, 'bold');
        doc.text(label, 14, y);
        y += 6;
        doc.setFont(undefined, 'normal');
        const lines = doc.splitTextToSize(m.content, 180);
        lines.forEach(line => {
          if (y > 280) { doc.addPage(); y = 20; }
          doc.text(line, 14, y);
          y += 5;
        });
        y += 6;
        if (y > 280) { doc.addPage(); y = 20; }
      });
      doc.save(`${title}.pdf`);
    }
  };

  const hasMessages = localMessages.length > 0;
  const plan = getPlan();
  const messagesUsed = getMessagesUsed();
  const messageLimit = getLimit();

  return (
    <div className="flex bg-background overflow-hidden" style={{ height: '100dvh' }}>
      <Sidebar
        conversations={conversations}
        activeId={activeConvId}
        onSelect={setActiveConvId}
        onNew={handleNewChat}
        onDelete={handleDeleteConv}
        onDeleteAll={() => setDeleteAllModalOpen(true)}
        onDeleteSelected={handleDeleteSelected}
        onInviteSelected={handleInviteSelected}
        onShare={handleShareConv}
        onExport={handleExportConv}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={() => { navigate('/settings'); setSidebarOpen(false); }}
        messagesUsed={messagesUsed}
        messageLimit={messageLimit}
        plan={plan}
        user={user}
        isAuthenticated={isAuthenticated}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['conversations'] })}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm flex-shrink-0" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 rounded-xl"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2 flex-1">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-heading font-semibold text-foreground">Nova AI</span>
          </div>
          {/* Share copied toast */}
          {shareCopied && (
            <div className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-full border border-green-200 dark:border-green-800 font-medium">
              <Check className="w-3 h-3" /> Link copied!
            </div>
          )}
          {plan === 'free' && isAuthenticated && !shareCopied && (
            <button
              onClick={() => setLimitModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-full border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors font-medium"
            >
              ⭐ Upgrade to Pro
            </button>
          )}
        </header>

        {/* Messages area */}
        {hasMessages ? (
          <ScrollArea ref={scrollRef} className="flex-1">
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
              {localMessages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}
              {isThinking && <ThinkingIndicator />}
            </div>
          </ScrollArea>
        ) : (
          <WelcomeScreen onSuggestionClick={handleSuggestion} userName={user?.full_name || ''} />
        )}

        <div>
          <ChatInput
            onSend={handleSend}
            isLoading={isThinking}
            initialValue={inputValue}
            plan={plan}
          />
        </div>
      </div>

      <UsageLimitModal
        isOpen={limitModalOpen}
        onClose={() => setLimitModalOpen(false)}
        plan={plan}
        onUpgrade={async () => { await upgradeToPro(); setLimitModalOpen(false); }}
        isAuthenticated={isAuthenticated}
      />

      <InviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        selectedConversations={inviteConversations}
      />

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />

      <DeleteAllModal
        isOpen={deleteAllModalOpen}
        onClose={() => setDeleteAllModalOpen(false)}
        onConfirm={handleDeleteAll}
        isDeleting={isDeletingAll}
      />
    </div>
  );

  function handleSuggestion(prompt) {
    setInputValue(prompt);
  }
}