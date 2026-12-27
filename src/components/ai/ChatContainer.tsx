'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState, useRef, useEffect } from 'react';

type Props = {};

const ChatContainer = (props: Props) => {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  });

  const [input, setInput] = useState('');

  // 获取聊天消息区域的 DOM 元素
  const scrollRef = useRef<HTMLDivElement>(null);

  // 当消息更新时，只滚动聊天框内部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* 消息区 */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-3"
      >
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex ${
              message.role === 'user'
                ? 'justify-end'
                : 'justify-start'
            }`}
          >
            <div
              className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed max-w-[80%] break-words ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {message.parts.map((part, index) =>
                part.type === 'text' ? (
                  <span key={index}>{part.text}</span>
                ) : null,
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 输入区 */}
      <form
        onSubmit={e => {
          e.preventDefault();

          if (input.trim() && status === 'ready') {
            sendMessage({ text: input });
            setInput('');
          }
        }}
        className="border-t border-gray-200 px-6 py-4 flex items-center gap-3 shrink-0"
      >
        <div className="relative flex-1 min-w-0">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={status !== 'ready'}
            maxLength={50}
            placeholder="问点什么..."
            className="w-full rounded-lg border border-gray-300 pl-4 pr-20 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors"
          />
          <span
          className={`absolute right-1 bottom-1  text-xs pointer-events-none transition-colors ${
            input.length >= 50 ? 'text-red-500' : 'text-gray-400'
          }`}
          >
          {input.length}/50
          </span>
        </div>

        <button
          type="submit"
          disabled={status !== 'ready'}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          发送
        </button>
      </form>
    </div>
  );
};

export default ChatContainer;