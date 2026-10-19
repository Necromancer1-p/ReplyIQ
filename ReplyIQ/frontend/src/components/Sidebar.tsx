import { MessageSquare, BarChart2, BookOpen, Link, Settings } from "lucide-react";
import { logger } from "@/lib/logger";

export function Sidebar() {
  logger.info("Sidebar", "Sidebar component rendered");
  return (
    <aside className="w-64 bg-[#0A1628] border-r border-[#2D3F56] hidden md:flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-[#2D3F56]">
        <span className="text-white font-bold text-lg tracking-wide">ReplyOne</span>
      </div>
      
      <nav className="flex-1 py-6 px-3 space-y-1">
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-[#1E6FE8]/10 text-[#1E6FE8] border-l-4 border-[#1E6FE8] transition-colors">
          <MessageSquare className="w-5 h-5" />
          <span className="text-sm font-medium">Your Inbox</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[#94A3B8] hover:bg-[#1A2940] hover:text-white transition-colors">
          <BarChart2 className="w-5 h-5" />
          <span className="text-sm font-medium">Analytics</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[#94A3B8] hover:bg-[#1A2940] hover:text-white transition-colors">
          <BookOpen className="w-5 h-5" />
          <span className="text-sm font-medium">Knowledge Base</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[#94A3B8] hover:bg-[#1A2940] hover:text-white transition-colors">
          <Link className="w-5 h-5" />
          <span className="text-sm font-medium">Channels</span>
        </a>
      </nav>

      <div className="p-3 border-t border-[#2D3F56]">
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[#94A3B8] hover:bg-[#1A2940] hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </a>
      </div>
    </aside>
  );
}