"use client";

import { useRef, useState, useEffect, FormEvent, KeyboardEvent } from "react";
import { HiOutlineDocumentDownload, HiUser, HiChatAlt2 } from "react-icons/hi";
import BotMessage from "./ui/bot-message";
import UserMessage from "./ui/user-message";
import LoadingMessage from "./ui/loading-message";
import { chatCompletion } from "@/actions/index";
import {
  Document,
  Page,
  Text,
  StyleSheet,
  PDFDownloadLink,
} from "@react-pdf/renderer";
import { motion, AnimatePresence } from "framer-motion";

// PDF Styles
const pdfStyles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 12,
    lineHeight: 1.5,
  },
  block: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 5,
  },
  userBlock: {
    backgroundColor: "#f2f7ff",
  },
  botBlock: {
    backgroundColor: "#e8efff",
  },
  sender: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  content: {
    marginLeft: 5,
  },
});

// Parse bold markdown-style text in PDF
function parseBold(text: string): JSX.Element[] {
  const parts = text.split(/(\*\*.*?\*\*)/);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <Text key={idx} style={{ fontWeight: "bold" }}>
        {part.slice(2, -2)}
      </Text>
    ) : (
      <Text key={idx}>{part}</Text>
    )
  );
}

// PDF component
const ChatHistoryPDF = ({ messages }: { messages: Message[] }) => (
  <Document>
    <Page size="A4" style={pdfStyles.page}>
      {messages.map((msg, idx) => (
        <Text
          key={idx}
          style={[
            pdfStyles.block,
            msg.role === "user" ? pdfStyles.userBlock : pdfStyles.botBlock,
          ]}
        >
          <Text style={pdfStyles.sender}>
            {msg.role === "user" ? "User:" : "Assistant:"}
          </Text>
          {"\n"}
          <Text style={pdfStyles.content}>{parseBold(msg.content)}</Text>
        </Text>
      ))}
    </Page>
  </Document>
);

// Types
export type Message = {
  content: string;
  role: "user" | "assistant" | "system";
};

// Main Component
export default function Chatbot() {
  const [userMessage, setUserMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi there! How can I help you today?",
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, loading]);

  // Handle send
  const handleSendMessage = async (
    e: FormEvent | KeyboardEvent<HTMLTextAreaElement>
  ) => {
    e.preventDefault?.();
    if (!userMessage.trim()) return;

    const newMessage: Message = { role: "user", content: userMessage };
    setMessages((prev) => [...prev, newMessage]);
    setUserMessage("");
    setLoading(true);

    try {
      const chatMessages = messages.slice(1); // Skip initial assistant message
      const res = await chatCompletion([...chatMessages, newMessage]);
      setTimeout(() => {
        const assistantContent = res?.choices?.[0]?.message?.content;
        if (assistantContent) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: assistantContent },
          ]);
        }
        setLoading(false);
      }, 1500);
    } catch (err) {
      console.error("Chat API Error:", err);
      setLoading(false);
    }
  };

  const hasChat = messages.length > 1;

  return (
    <div className="fixed inset-0 bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[90vh] bg-white border border-blue-400 shadow-lg rounded-lg flex flex-col">
        {/* Header */}
        <div className="border-b border-blue-400 px-4 py-3 flex items-center justify-between bg-blue-400 text-white rounded-t-lg">
          <h2 className="text-base font-semibold">Chatbot</h2>
          {hasChat && (
            <PDFDownloadLink
              document={<ChatHistoryPDF messages={messages} />}
              fileName="chat_history.pdf"
              className="text-white cursor-pointer"
            >
              <HiOutlineDocumentDownload size={20} />
            </PDFDownloadLink>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className={`flex items-start gap-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {isUser ? (
                    <HiUser className="text-blue-600" size={20} />
                  ) : (
                    <HiChatAlt2 className="text-blue-400" size={20} />
                  )}
                  {isUser ? <UserMessage {...msg} /> : <BotMessage {...msg} />}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {loading && <LoadingMessage />}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-blue-400 px-4 py-3">
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2"
          >
            <textarea
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              rows={1}
              placeholder="Type your message..."
              className="flex-1 resize-none rounded-md border border-blue-400 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              type="submit"
              className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500 transition shadow-sm cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
