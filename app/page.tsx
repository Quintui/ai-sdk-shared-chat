"use client";

import { ChatPanel } from "@/components/chat/chat-panel";
import { DocumentPanel } from "@/components/chat/document-panel";
import { Sidebar } from "@/components/chat/sidebar";
import { ChatProvider } from "@/components/chat-provider";

export default function ChatApp() {
  return (
    <div className="flex h-screen bg-[#1e1e1e] text-[#e5e5e5]">
      <ChatProvider>
        <Sidebar />
        <ChatPanel />
        <DocumentPanel />
      </ChatProvider>
    </div>
  );
}
