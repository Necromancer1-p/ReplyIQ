import { logger } from "@/lib/logger";
import { ConversationList } from "@/components/ConversationList";
import { ChatThread } from "@/components/ChatThread";

export default function Home() {
  logger.info("LiveInbox", "Inbox page mounted");

  return (
    <div className="flex flex-col h-full bg-[#0D1B2A]">
      {/* 1. Top Metrics Bar */}
      <div className="p-6 border-b border-[#2D3F56]">
        <h1 className="text-2xl font-bold text-white mb-6">Your Inbox</h1>
        <div className="flex gap-4">
          <MetricPill title="Open Conversations" value="12" />
          <MetricPill title="AI Handling" value="8" color="text-[#10B981]" />
          <MetricPill title="Awaiting Human" value="3" color="text-[#F59E0B]" />
          <MetricPill title="Resolved Today" value="45" color="text-[#94A3B8]" />
        </div>
      </div>

      {/* 2. Main Chat Area (Grid Setup) */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Panel: Conversation List (320px fixed width) */}
        <div className="w-[320px] border-r border-[#2D3F56] bg-[#0A1628] flex flex-col">
          <ConversationList />
        </div>

        {/* Right Panel: Conversation Detail (Fluid width) */}
        <div className="flex-1 bg-[#0D1B2A] flex flex-col relative">
          <ChatThread />
        </div>

      </div>
    </div>
  );
}

function MetricPill({ title, value, color = "text-white" }: { title: string; value: string; color?: string }) {
  return (
    <div className="bg-[#1A2940] border border-[#2D3F56] px-5 py-2.5 rounded-full flex items-center gap-4 shadow-sm">
      <span className="text-[#94A3B8] text-sm font-medium">{title}</span>
      <span className={`text-lg font-bold ${color}`}>{value}</span>
    </div>
  );
}