import React, { useEffect, useState } from 'react';
import MessageModal from './MessageModal';

interface TempEmail {
  id: string;
  address: string;
  expiresAt: string;
}

interface Message {
  id: string;
  from: string;
  subject: string;
  date: string;
}

const TEN_MINUTES = 10 * 60;

function App() {
  const [email, setEmail] = useState<TempEmail | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(TEN_MINUTES);
  const [modal, setModal] = useState<{ open: boolean; message?: Message }>( { open: false });
  const [error, setError] = useState<string | null>(null);

  // Create temp email on mount
  useEffect(() => {
    fetch('/api/create', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        setEmail(data);
        setTimer(Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to create temp email.');
        setLoading(false);
      });
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!email) return;
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [email, timer]);

  // Poll inbox every 10s
  useEffect(() => {
    if (!email) return;
    const fetchMessages = () => {
      fetch(`/api/messages/${email.id}`)
        .then(res => res.json())
        .then(setMessages)
        .catch(() => setError('Failed to fetch messages.'));
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 10000);
    return () => clearInterval(interval);
  }, [email]);

  const copyEmail = () => {
    if (email) navigator.clipboard.writeText(email.address);
  };

  const handleDelete = () => {
    if (!email) return;
    fetch(`/api/${email.id}`, { method: 'DELETE' })
      .then(() => window.location.reload());
  };

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (error) return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>;
  if (!email) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4">
      <div className="w-full max-w-md bg-white rounded shadow p-6 mt-10">
        <h1 className="text-2xl font-bold mb-2 text-center">Temporary Email</h1>
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-lg">{email.address}</span>
          <button onClick={copyEmail} className="ml-2 px-2 py-1 bg-blue-100 rounded text-blue-700 hover:bg-blue-200">Copy</button>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <span>Expires in: {Math.floor(timer/60)}:{(timer%60).toString().padStart(2,'0')}</span>
          <button onClick={handleDelete} className="text-red-500 hover:underline">Delete</button>
        </div>
        <h2 className="font-semibold mb-2">Inbox</h2>
        <div className="space-y-2 min-h-[80px]">
          {messages.length === 0 && <div className="text-gray-400 text-center">No messages yet.</div>}
          {messages.map(msg => (
            <div key={msg.id} className="border rounded p-2 cursor-pointer hover:bg-gray-100" onClick={() => setModal({ open: true, message: msg })}>
              <div className="font-semibold">{msg.subject}</div>
              <div className="text-xs text-gray-500">From: {msg.from} • {msg.date}</div>
            </div>
          ))}
        </div>
      </div>
      {modal.open && modal.message && (
        <MessageModal message={modal.message} onClose={() => setModal({ open: false })} />
      )}
    </div>
  );
}

export default App;
