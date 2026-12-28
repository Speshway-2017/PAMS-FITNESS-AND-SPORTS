import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Send, Image as ImageIcon, Check, CheckCheck, Shield, Circle } from 'lucide-react';
import api from '../../lib/api';
import { getSocket } from '../../services/socket';

/**
 * Private 1-on-1 real-time Socket.IO chat between the booking Customer and Assigned Trainer.
 * Admins cannot access this endpoint or room (enforced server-side).
 */
export default function BookingPrivateChatModal({
  booking,
  currentUser,
  onClose,
  onMessagesRead = null,
  accentColor = '#10B981',
}) {
  const [messages, setMessages] = useState([]);
  const [peer, setPeer] = useState(null);
  const [peerOnline, setPeerOnline] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const listEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const myId = String(currentUser?._id || currentUser?.id || '');
  const bookingMongoId = String(booking?._id || '');

  const scrollToBottom = () => {
    setTimeout(() => {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const fetchChatHistory = useCallback(async () => {
    if (!bookingMongoId) return;
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/api/messages/${bookingMongoId}`);
      if (res.data?.success) {
        setMessages(res.data.data || []);
        if (res.data.peer) {
          setPeer(res.data.peer);
          setPeerOnline(Boolean(res.data.peer.isOnline));
        }
        if (typeof onMessagesRead === 'function') {
          onMessagesRead(bookingMongoId);
        }
        scrollToBottom();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load private messages.');
    } finally {
      setLoading(false);
    }
  }, [bookingMongoId, onMessagesRead]);

  useEffect(() => {
    if (!bookingMongoId) return;
    fetchChatHistory();

    const socket = getSocket();
    socket.emit('join:booking-chat', { bookingId: bookingMongoId }, (ack) => {
      if (ack?.ok && typeof ack.peerOnline === 'boolean') {
        setPeerOnline(ack.peerOnline);
      }
    });

    const handleIncomingMessage = (msg) => {
      if (String(msg?.bookingId || '') !== bookingMongoId) return;
      setMessages((prev) => {
        if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
        return [...prev, msg];
      });
      scrollToBottom();

      // If this client is receiver and modal is open, mark as read immediately
      if (String(msg.receiverId) === myId && msg._id) {
        api.put(`/api/messages/${msg._id}/read`).catch(() => {});
        if (typeof onMessagesRead === 'function') onMessagesRead(bookingMongoId);
      }
    };

    const handleMessageRead = (payload) => {
      if (String(payload?.bookingId || '') !== bookingMongoId) return;
      const ids = new Set((payload.messageIds || []).map(String));
      setMessages((prev) =>
        prev.map((m) =>
          ids.has(String(m._id)) || String(m.senderId) === myId ? { ...m, readStatus: true, readAt: payload.readAt || new Date().toISOString() } : m
        )
      );
    };

    const handleTyping = (payload) => {
      if (String(payload?.bookingId || '') !== bookingMongoId) return;
      if (String(payload?.userId || '') !== myId) {
        setPeerTyping(Boolean(payload.isTyping));
      }
    };

    const handleOnline = ({ userId }) => {
      if (peer?._id && String(userId) === String(peer._id)) setPeerOnline(true);
    };
    const handleOffline = ({ userId }) => {
      if (peer?._id && String(userId) === String(peer._id)) setPeerOnline(false);
    };

    socket.on('chat:message', handleIncomingMessage);
    socket.on('message:read', handleMessageRead);
    socket.on('chat:typing', handleTyping);
    socket.on('user:online', handleOnline);
    socket.on('user:offline', handleOffline);

    return () => {
      socket.emit('leave:booking-chat', { bookingId: bookingMongoId });
      socket.off('chat:message', handleIncomingMessage);
      socket.off('message:read', handleMessageRead);
      socket.off('chat:typing', handleTyping);
      socket.off('user:online', handleOnline);
      socket.off('user:offline', handleOffline);
    };
  }, [bookingMongoId, myId, peer?._id, fetchChatHistory, onMessagesRead]);

  const handleTextChange = (e) => {
    setText(e.target.value);
    const socket = getSocket();
    socket.emit('chat:typing', { bookingId: bookingMongoId, isTyping: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('chat:typing', { bookingId: bookingMongoId, isTyping: false });
    }, 1200);
  };

  const handlePickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment(String(reader.result || ''));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!text.trim() && !attachment) || sending) return;
    try {
      setSending(true);
      setError('');
      const res = await api.post('/api/messages', {
        bookingId: bookingMongoId,
        message: text.trim(),
        attachment,
      });
      if (res.data?.success && res.data?.data) {
        const sent = res.data.data;
        setMessages((prev) => (prev.some((m) => String(m._id) === String(sent._id)) ? prev : [...prev, sent]));
        setText('');
        setAttachment('');
        getSocket().emit('chat:typing', { bookingId: bookingMongoId, isTyping: false });
        scrollToBottom();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  if (!booking) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        data-testid="private-chat-modal"
        style={{
          width: '100%',
          maxWidth: 540,
          height: '82vh',
          maxHeight: 680,
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            background: '#0F172A',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                background: accentColor,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 15,
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {peer?.avatar ? (
                <img src={peer.avatar} alt={peer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                (peer?.name || booking.trainerAssigned || booking.customerName || 'P').charAt(0).toUpperCase()
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {peer?.name || booking.trainerAssigned || booking.customerName}
                </span>
                <Circle
                  size={9}
                  fill={peerOnline ? '#10B981' : '#64748B'}
                  color={peerOnline ? '#10B981' : '#64748B'}
                />
                <span style={{ fontSize: 10.5, fontWeight: 600, color: peerOnline ? '#34D399' : '#94A3B8' }}>
                  {peerTyping ? 'typing...' : peerOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 1 }}>
                {booking.bookingId} • {booking.trainingProgram || booking.activity} ({booking.date})
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: 10,
              width: 32,
              height: 32,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Privacy Strip */}
        <div
          style={{
            padding: '7px 14px',
            background: '#F0FDF4',
            borderBottom: '1px solid #BBF7D0',
            fontSize: 11,
            color: '#15803D',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Shield size={13} />
          <span>Private 1-on-1 Session Channel — Accessible only to Customer & Assigned Trainer</span>
        </div>

        {/* Message List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 30, color: '#64748B', fontSize: 13 }}>
              Loading private conversation...
            </div>
          ) : error && messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: '#DC2626', fontSize: 12.5 }}>
              {error}
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: '#64748B', fontSize: 12.5 }}>
              No messages yet. Say hello and coordinate your training session!
            </div>
          ) : (
            messages.map((m) => {
              const isMine = String(m.senderId) === myId;
              return (
                <div
                  key={m._id}
                  style={{
                    alignSelf: isMine ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    background: isMine ? accentColor : '#FFFFFF',
                    color: isMine ? '#FFFFFF' : '#0F172A',
                    border: isMine ? 'none' : '1px solid #E2E8F0',
                    borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    padding: '9px 12px',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  {m.attachment && (
                    <img
                      src={m.attachment}
                      alt="Attachment"
                      style={{
                        maxWidth: '100%',
                        maxHeight: 220,
                        borderRadius: 10,
                        marginBottom: m.message ? 7 : 0,
                        display: 'block',
                      }}
                    />
                  )}
                  {m.message && (
                    <div style={{ fontSize: 13, lineHeight: 1.45, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {m.message}
                    </div>
                  )}
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 10,
                      opacity: isMine ? 0.9 : 0.65,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 4,
                    }}
                  >
                    <span>
                      {m.createdAt
                        ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'Now'}
                    </span>
                    {isMine &&
                      (m.readStatus ? (
                        <CheckCheck size={13} title="Read" />
                      ) : (
                        <Check size={13} title="Sent" />
                      ))}
                  </div>
                </div>
              );
            })
          )}
          <div ref={listEndRef} />
        </div>

        {/* Attachment Preview */}
        {attachment && (
          <div style={{ padding: '8px 14px', background: '#F1F5F9', borderTop: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src={attachment} alt="Preview" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8 }} />
              <span style={{ fontSize: 11.5, fontWeight: 600, color: '#334155' }}>Image attached</span>
            </div>
            <button
              type="button"
              onClick={() => setAttachment('')}
              style={{ border: 'none', background: 'transparent', color: '#DC2626', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
            >
              Remove
            </button>
          </div>
        )}

        {error && messages.length > 0 && (
          <div style={{ padding: '6px 14px', background: '#FEF2F2', color: '#DC2626', fontSize: 11.5 }}>
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSend}
          style={{
            padding: '10px 14px',
            borderTop: '1px solid #E2E8F0',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handlePickImage}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach Image"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ImageIcon size={17} />
          </button>
          <input
            type="text"
            placeholder="Write a message to your coach/athlete..."
            value={text}
            onChange={handleTextChange}
            style={{
              flex: 1,
              height: 38,
              borderRadius: 10,
              border: '1px solid #CBD5E1',
              padding: '0 12px',
              fontSize: 13,
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={sending || (!text.trim() && !attachment)}
            style={{
              height: 38,
              padding: '0 14px',
              borderRadius: 10,
              border: 'none',
              background: accentColor,
              color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: sending || (!text.trim() && !attachment) ? 'not-allowed' : 'pointer',
              opacity: sending || (!text.trim() && !attachment) ? 0.6 : 1,
            }}
          >
            <Send size={14} />
            <span>{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

