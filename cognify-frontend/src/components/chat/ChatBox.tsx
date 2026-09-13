import { useState, useRef, useCallback, useEffect, type FC } from 'react';
import { IoSend } from 'react-icons/io5';
import { FaRobot, FaUser, FaTrash } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { motion } from 'framer-motion';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

// ============================================================================
// Types
// ============================================================================

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatBoxProps {
  documentIds: string[];
}

// ============================================================================
// Constants
// ============================================================================

const FASTAPI_URL = import.meta.env.VITE_FASTAPI_URL || 'http://localhost:8000';

const QUICK_PROMPTS = [
  'Summarize the key points',
  'What is the main topic?',
  'Explain this simply',
  'Create a study plan',
];

// ============================================================================
// Markdown Message Component
// ============================================================================

interface MessageContentProps {
  content: string;
  isUser: boolean;
}

const MessageContent: FC<MessageContentProps> = ({ content, isUser }) => {
  if (isUser) {
    return <span>{content}</span>;
  }

  return (
    <div className="markdown-content overflow-hidden w-full">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // Headings - high contrast in dark mode
          h1: ({ children }) => <h1 className="text-lg font-bold text-neutral-900 dark:text-slate-100 mt-3 mb-2">{children}</h1>,
          h2: ({ children }) => <h2 className="text-base font-bold text-neutral-900 dark:text-slate-100 mt-3 mb-2">{children}</h2>,
          h3: ({ children }) => <h3 className="text-sm font-bold text-neutral-900 dark:text-slate-100 mt-2 mb-1">{children}</h3>,
          
          // Paragraph
          p: ({ children }) => <p className="mb-2 last:mb-0 text-neutral-700 dark:text-slate-200">{children}</p>,
          
          // Lists
          ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
          li: ({ children }) => <li className="text-neutral-700 dark:text-slate-200">{children}</li>,
          
          // Inline
          strong: ({ children }) => <strong className="font-bold text-neutral-900 dark:text-white">{children}</strong>,
          em: ({ children }) => <em className="italic text-neutral-600 dark:text-slate-300">{children}</em>,
          
          // Code
          code: ({ className, children }) => {
            const isInline = !className;
            if (isInline) {
              return <code className="bg-neutral-200 dark:bg-slate-600 px-1 py-0.5 rounded text-neutral-800 dark:text-slate-100 text-xs">{children}</code>;
            }
            return (
              <pre className="bg-neutral-100 dark:bg-slate-700 border border-neutral-200 dark:border-slate-600 p-2 rounded my-2 overflow-x-auto">
                <code className="text-xs text-neutral-800 dark:text-slate-100">{children}</code>
              </pre>
            );
          },
          
          // Links - high contrast in dark (sky/cyan)
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-neutral-900 dark:text-sky-300 font-medium underline hover:no-underline dark:hover:text-sky-200">
              {children}
            </a>
          ),
          
          // Blockquote
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-neutral-400 dark:border-slate-500 pl-3 my-2 text-neutral-600 dark:text-slate-300 italic">
              {children}
            </blockquote>
          ),
          
          // Tables
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-lg border border-neutral-200 dark:border-slate-600 shadow-sm">
              <table className="min-w-full divide-y divide-neutral-200 dark:divide-slate-600 text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-neutral-100 dark:bg-slate-700">{children}</thead>,
          th: ({ children }) => <th className="px-3 py-2 text-left font-semibold text-neutral-900 dark:text-slate-100 border-b border-neutral-200 dark:border-slate-600">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 text-neutral-700 dark:text-slate-200 border-b border-neutral-200 dark:border-slate-600 last:border-0">{children}</td>,
          tr: ({ children }) => <tr className="hover:bg-neutral-50 dark:hover:bg-slate-600/50 transition-colors last:bg-transparent">{children}</tr>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

// ============================================================================
// Main Component
// ============================================================================

const ChatBox: FC<ChatBoxProps> = ({ documentIds }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Generate a storage key based on document IDs
  const storageKey = `chat_history_${documentIds.sort().join('_').substring(0, 50)}`;

  // Load chat history from localStorage on mount or when documents change
  useEffect(() => {
    if (documentIds.length > 0) {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setMessages(parsed);
          }
        }
      } catch (e) {
        console.warn('[ChatBox] Failed to load chat history:', e);
      }
    } else {
      setMessages([]);
    }
  }, [storageKey, documentIds.length]);

  // Save chat history to localStorage when messages change
  useEffect(() => {
    if (messages.length > 0 && documentIds.length > 0) {
      try {
        // Keep only last 50 messages to avoid storage limits
        const toStore = messages.slice(-50);
        localStorage.setItem(storageKey, JSON.stringify(toStore));
      } catch (e) {
        console.warn('[ChatBox] Failed to save chat history:', e);
      }
    }
  }, [messages, storageKey, documentIds.length]);

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {
      console.warn('[ChatBox] Failed to clear chat history:', e);
    }
  }, [storageKey]);

  const sendMessage = useCallback(async (messageText?: string) => {
    const query = messageText || input.trim();
    if (!query) return;

    if (documentIds.length === 0) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "**Please upload and process study materials first!** 📚\n\nI need content to help you with."
      }]);
      return;
    }

    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));

      console.log('[ChatBox] Sending to:', `${FASTAPI_URL}/api/chat`);
      console.log('[ChatBox] Document IDs:', documentIds);

      // Get JWT token from localStorage
      const token = localStorage.getItem('accessToken');
      if (!token) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: '**Please log in again.** Your session may have expired.'
        }]);
        return;
      }

      const response = await axios.post(`${FASTAPI_URL}/api/chat`, {
        query,
        document_ids: documentIds,
        chat_history: chatHistory
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 90000
      });

      console.log('[ChatBox] Response received');

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.data.answer
      }]);
    } catch (error: any) {
      console.error('[ChatBox] Error:', error);
      let message = 'Something went wrong. Please try again.';
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        message = '**Request timed out.** The AI is taking too long. Try a shorter question or try again in a moment.';
      } else if (error.response?.status === 401) {
        message = '**Session expired.** Please refresh the page and log in again.';
      } else if (error.response?.status === 400) {
        message = `**Invalid request:** ${error.response?.data?.detail || 'Check that this workspace has been generated first.'}`;
      } else if (error.response?.data?.detail) {
        message = `**Error:** ${typeof error.response.data.detail === 'string' ? error.response.data.detail : JSON.stringify(error.response.data.detail)}`;
      } else if (error.message) {
        message = `**Error:** ${error.message}. Is the AI service running at ${FASTAPI_URL}?`;
      }
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: message
      }]);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 100);
    }
  }, [input, documentIds, messages, scrollToBottom]);

  return (
    <div className="w-full lg:w-[450px] h-full flex flex-col bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm dark:shadow-none relative">
      {/* Header - dark accent */}
      <div className="flex-shrink-0 px-4 py-3 bg-neutral-900 dark:bg-slate-800 border-b border-neutral-900 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <HiSparkles className="text-white text-lg" />
          </div>
          <div>
            <h2 className="text-white font-semibold text-base">AI Study Tutor</h2>
            <p className="text-neutral-400 text-xs">Ask about your materials</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                title="Clear chat history"
              >
                <FaTrash size={12} />
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400"></span>
              <span className="text-neutral-400 text-xs">Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-4 relative bg-[#faf9f7] dark:bg-slate-950">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-neutral-200 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
              <FaRobot className="text-3xl text-neutral-500 dark:text-slate-400" />
            </div>
            <h3 className="text-neutral-900 dark:text-slate-100 font-semibold mb-2">Welcome!</h3>
            <p className="text-neutral-600 dark:text-slate-400 text-sm mb-6 max-w-xs">
              I'm your AI study assistant. Ask me anything about your uploaded content.
            </p>
            <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-2 bg-white dark:bg-slate-800 hover:bg-neutral-100 dark:hover:bg-slate-700 border border-neutral-200 dark:border-slate-600 rounded-lg text-xs text-neutral-700 dark:text-slate-300 text-left transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center ${
                msg.role === 'user' ? 'bg-neutral-600 dark:bg-slate-600' : 'bg-neutral-900 dark:bg-slate-700'
              }`}>
                {msg.role === 'user' ? (
                  <FaUser className="text-white text-xs" />
                ) : (
                  <FaRobot className="text-white text-xs" />
                )}
              </div>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm overflow-hidden break-words ${
                msg.role === 'user'
                  ? 'bg-neutral-900 dark:bg-slate-800 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-neutral-800 dark:text-slate-200 border border-neutral-200 dark:border-slate-600 shadow-sm chat-message-content'
              }`}>
                <MessageContent content={msg.content} isUser={msg.role === 'user'} />
              </div>
            </motion.div>
          ))
        )}
        
        <style>{`
          .chat-message-content h1, .chat-message-content h2, .chat-message-content h3 {
            border-bottom: 1px solid #e5e5e5;
            padding-bottom: 4px;
            margin-bottom: 12px;
          }
          .chat-message-content table tr:nth-child(even) {
            background: #fafafa;
          }
          .chat-message-content p {
            line-height: 1.6;
          }
          .dark .chat-message-content h1, .dark .chat-message-content h2, .dark .chat-message-content h3 {
            border-bottom-color: #475569;
          }
          .dark .chat-message-content table tr:nth-child(even) {
            background: rgba(255,255,255,0.06);
          }
        `}</style>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-start gap-2"
          >
            <div className="w-7 h-7 rounded-lg bg-neutral-900 flex-shrink-0 flex items-center justify-center">
              <FaRobot className="text-white text-xs" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm">
              <span className="text-neutral-600 dark:text-slate-400 text-xs">Thinking</span>
              <div className="flex gap-0.5">
                <span className="w-1 h-1 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1 h-1 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1 h-1 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 p-3 bg-white dark:bg-slate-900 border-t border-neutral-200 dark:border-slate-700">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim() && !isLoading) {
              sendMessage();
            }
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            disabled={isLoading}
            className="flex-1 bg-neutral-100 dark:bg-slate-800 border border-neutral-200 dark:border-slate-600 rounded-lg px-4 py-2.5 text-neutral-900 dark:text-slate-100 text-sm placeholder-neutral-500 dark:placeholder-slate-400 focus:outline-none focus:border-neutral-900 dark:focus:border-slate-400 focus:ring-1 focus:ring-neutral-900 dark:focus:ring-slate-400 disabled:opacity-50"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-10 h-10 bg-neutral-900 dark:bg-slate-700 hover:bg-neutral-800 dark:hover:bg-slate-600 disabled:opacity-50 disabled:hover:bg-neutral-900 dark:disabled:hover:bg-slate-700 rounded-lg flex items-center justify-center transition-colors"
          >
            <IoSend className="text-white" />
          </button>
        </form>
        <p className="text-center text-[10px] text-neutral-500 dark:text-slate-400 mt-2">
          Answers based on your uploaded materials
        </p>
      </div>
    </div>
  );
};

export default ChatBox;
