"use client";

import { useState } from "react";
import { logger } from "@/lib/logger";
import { ConversationList } from "@/components/ConversationList";
import { ChatThread } from "@/components/ChatThread";

// Centralized mock data
export const CONVERSATIONS = [
  { id: "RS-9021", name: "Rahul Sharma", channel: "WHATSAPP", time: "10:42:01", preview: "How much is it with shipping to Delhi?", status: "AI_AUTO", unread: true },
  { id: "PP-3142", name: "Priya Patel", channel: "INSTAGRAM", time: "09:15:33", preview: "My order hasn't arrived yet.", status: "MANUAL_REQ", unread: true },
  { id: "AK-8801", name: "Amit Kumar", channel: "WEBSITE", time: "08:12:00", preview: "Do you deliver to Hisar?", status: "RESOLVED", unread: false },
  { id: "NS-5510", name: "Neha Singh", channel: "WHATSAPP", time: "YDAY", preview: "Thanks, I will place the order now.", status: "AI_AUTO", unread: false }
];

export default function Home() {
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const activeChat = CONVERSATIONS.find(c => c.id === activeId) || CONVERSATIONS[0];

  return (
    <div className="flex flex-col h-full bg-[#050B14]">
      {/* 1. Strict Metrics Bar */}
      <div className="p-4 border-b border-[#1E2D40] bg-[#0A121F]">
        <h1 className="text-sm font-mono font-bold mb-4 uppercase tracking-widest text-[#64748B]">System / <span className="text-white">Active Queue</span></h1>
        <div className="flex gap-3">
          <MetricBlock title="OPEN_THREADS" value="12" />
          <MetricBlock title="AI_HANDLING" value="8" color="text-[#00E676]" />
          <MetricBlock title="AWAITING_MANUAL" value="3" color="text-[#FF9100]" />
          <MetricBlock title="RESOLVED_24H" value="45" color="text-[#64748B]" />
        </div>
      </div>

      {/* 2. Main Chat Area */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Panel */}
        <div className="w-[320px] border-r border-[#1E2D40] bg-[#050B14] flex flex-col">
          <ConversationList 
            conversations={CONVERSATIONS} 
            activeId={activeId} 
            onSelect={setActiveId} 
          />
        </div>

        {/* Right Panel */}
        <div className="flex-1 bg-[#050B14] flex flex-col relative">
          <ChatThread key={activeId} chat={activeChat} />
        </div>

      </div>
    </div>
  );
}

function MetricBlock({ title, value, color = "text-white" }: { title: string; value: string; color?: string }) {
  return (
    <div className="bg-[#050B14] border border-[#1E2D40] p-3 flex flex-col gap-1 min-w-[140px]">
      <span className="text-[#64748B] text-[10px] font-mono font-bold uppercase tracking-wider">{title}</span>
      <span className={`text-xl font-mono font-bold ${color}`}>{value}</span>
    </div>
  );
}