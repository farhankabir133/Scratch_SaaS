import React from 'react';

interface Message {
  id: string;
  from: string;
  subject: string;
  date: string;
  body?: string;
}

const MessageModal = ({ message, onClose }: { message: Message; onClose: () => void }) => (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div className="bg-white rounded shadow-lg p-6 w-full max-w-lg relative">
      <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700">&times;</button>
      <h3 className="text-lg font-bold mb-2">{message.subject}</h3>
      <div className="text-xs text-gray-500 mb-2">From: {message.from} • {message.date}</div>
      <div className="whitespace-pre-wrap text-sm">{message.body || 'Loading...'}</div>
    </div>
  </div>
);

export default MessageModal;
