'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { springSnappy } from '@/lib/animations';
import { useChat, type ChatMessage } from '../hooks/use-chat';
import { SafeMeetupPicker } from './safe-meetup-picker';

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  otherUserName: string;
  defaultCampusSpot?: string;
  initialMessages: ChatMessage[];
}

export function ChatWindow({
  conversationId,
  currentUserId,
  otherUserName,
  defaultCampusSpot,
  initialMessages,
}: ChatWindowProps) {
  const { messages, connected, sending, error, send } = useChat(
    conversationId,
    currentUserId,
    otherUserName,
    initialMessages
  );
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;
    const text = newMessage;
    setNewMessage('');
    const ok = await send(text);
    if (!ok) {
      setNewMessage(text);
    }
  }

  return (
    <div className="flex flex-col h-[560px] bg-card border-x border-b border-border rounded-b-xl shadow-sm">
      {/* Connection status bar */}
      <div className="px-4 py-1.5 border-b border-border bg-muted/40 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Always meet in a public, well-lit campus meetup spot.</span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              connected ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
          />
          {connected ? 'Connected' : 'Connecting...'}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No messages yet. Say hi or suggest a safe campus meetup spot!
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender_id === currentUserId;
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={springSnappy}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                    isOwn
                      ? 'bg-gradient-to-r from-primary-mint to-primary-emerald text-white rounded-br-sm'
                      : 'bg-muted text-foreground border border-border rounded-bl-sm'
                  }`}
                >
                  {!isOwn && message.sender && (
                    <p className="text-[11px] opacity-70 mb-0.5 font-medium">
                      {message.sender.full_name}
                    </p>
                  )}
                  <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                    {message.content}
                  </p>
                  <p className="text-[10px] opacity-75 mt-1 text-right">
                    {message.created_at
                      ? new Date(message.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="px-4 py-2 bg-destructive/10 text-destructive text-xs border-t border-destructive/20">
          {error}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-border p-3 bg-background rounded-b-xl">
        <div className="flex items-center gap-2">
          <SafeMeetupPicker
            defaultSpot={defaultCampusSpot}
            onPropose={async (msg) => {
              await send(msg);
            }}
            disabled={sending}
          />
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-ring"
            disabled={sending}
          />
          <motion.button
            type="submit"
            disabled={!newMessage.trim() || sending}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-primary-mint to-primary-emerald text-white text-sm font-semibold rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
          </motion.button>
        </div>
      </form>
    </div>
  );
}
