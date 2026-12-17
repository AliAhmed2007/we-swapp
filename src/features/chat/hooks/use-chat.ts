'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { sendMessage } from '../actions';

export interface ChatMessage {
  id: string;
  content: string;
  sender_id: string;
  created_at: string | null;
  sender: {
    full_name: string;
  } | null;
}

export function useChat(
  conversationId: string,
  currentUserId: string,
  otherUserName: string,
  initialMessages: ChatMessage[]
) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const incoming = payload.new as {
            id: string;
            content: string;
            sender_id: string;
            created_at: string | null;
          };

          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) {
              return prev;
            }
            const nextMsg: ChatMessage = {
              id: incoming.id,
              content: incoming.content,
              sender_id: incoming.sender_id,
              created_at: incoming.created_at,
              sender: {
                full_name: incoming.sender_id === currentUserId ? 'You' : otherUserName,
              },
            };
            return [...prev, nextMsg];
          });
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED');
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId, currentUserId, otherUserName]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return false;

      setSending(true);
      setError(null);

      const result = await sendMessage(conversationId, trimmed);
      setSending(false);

      if (result.error) {
        setError(result.error);
        return false;
      }

      if (result.message) {
        const saved = result.message as ChatMessage;
        setMessages((prev) => {
          if (prev.some((m) => m.id === saved.id)) return prev;
          return [...prev, saved];
        });
      }

      return true;
    },
    [conversationId, sending]
  );

  return {
    messages,
    connected,
    sending,
    error,
    send,
  };
}
