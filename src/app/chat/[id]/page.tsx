'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { borrowersApi, messagesApi } from '@/lib/api';

export default function ChatPage() {
  const params = useParams();
  const borrowerId = params.id as string;

  const [borrower, setBorrower] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [inputMessage, setInputMessage] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, [borrowerId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await borrowersApi.getById(borrowerId);

      if (response.success) {
        setBorrower(response.data.borrower);
        setMessages(response.data.messages || []);
      } else {
        alert('Borrower not found');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load conversation');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputMessage.trim()) return;

    try {
      setSending(true);
      const response = await messagesApi.sendIncoming(borrowerId, inputMessage);

      if (response.success) {
        // Add both incoming and outgoing messages
        setMessages((prev) => [...prev, response.data.incoming, response.data.outgoing]);
        setInputMessage('');

        // Update borrower status if changed
        if (response.data.borrowerStatus && borrower) {
          setBorrower({ ...borrower, status: response.data.borrowerStatus });
        }
      } else {
        alert(`Failed: ${response.error}`);
      }
    } catch (error: any) {
      console.error('Send message error:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '12px', color: '#999' }}>Loading conversation...</p>
      </div>
    );
  }

  if (!borrower) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <p style={{ color: '#999' }}>Borrower not found</p>
        <a href="/borrowers">
          <button className="btn btn-primary" style={{ marginTop: '16px' }}>
            Back to Borrowers
          </button>
        </a>
      </div>
    );
  }

  const getStatusBadgeClass = (status: string) => {
    const classMap: Record<string, string> = {
      NEW: 'badge-new',
      CONTACTED: 'badge-contacted',
      PTP: 'badge-ptp',
      DISPUTE: 'badge-dispute',
      UNRESPONSIVE: 'badge-unresponsive',
    };
    return `badge ${classMap[status] || ''}`;
  };

  return (
    <div className="chat-container">
      {/* Borrower Info Header */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
              {borrower.name}
            </h1>
            <div style={{ color: '#666', fontSize: '14px' }}>
              <p>{borrower.phone} • {borrower.email}</p>
              <p style={{ marginTop: '4px' }}>
                Channel: <strong>{borrower.preferredChannel}</strong>
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={getStatusBadgeClass(borrower.status)} style={{ marginBottom: '8px', display: 'inline-block' }}>
              {borrower.status}
            </span>
            <p style={{ fontSize: '14px', color: '#666' }}>
              <strong style={{ color: '#d32f2f', fontSize: '18px' }}>${borrower.amountDue}</strong> due
            </p>
            <p style={{ fontSize: '12px', color: '#999' }}>
              {borrower.daysOverdue} days overdue
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="card" style={{ minHeight: '400px', maxHeight: '600px', overflowY: 'auto', marginBottom: '20px' }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            <p>No messages yet. Start a conversation below!</p>
          </div>
        ) : (
          <div>
            {messages.map((msg) => (
              <div
                key={msg._id}
                style={{
                  display: 'flex',
                  justifyContent: msg.direction === 'INCOMING' ? 'flex-start' : 'flex-end',
                  marginBottom: '12px',
                }}
              >
                <div
                  className={`message-bubble ${msg.direction === 'INCOMING' ? 'message-incoming' : 'message-outgoing'}`}
                >
                  {msg.subject && (
                    <div style={{ fontWeight: '600', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '4px' }}>
                      {msg.subject}
                    </div>
                  )}
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.body}</div>
                  <div style={{ fontSize: '11px', marginTop: '6px', opacity: 0.7 }}>
                    {new Date(msg.createdAt).toLocaleTimeString()}
                    {msg.action && ` • ${msg.action}`}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="card">
        <form onSubmit={handleSendMessage}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              className="form-input"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type borrower's response here (simulation)..."
              disabled={sending}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" disabled={sending || !inputMessage.trim()}>
              {sending ? 'Sending...' : 'Send as Borrower'}
            </button>
          </div>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
            💡 This simulates the borrower replying. The AI agent will automatically respond.
          </p>
        </form>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <a href="/borrowers">
          <button className="btn btn-secondary">Back to Borrowers</button>
        </a>
      </div>
    </div>
  );
}
