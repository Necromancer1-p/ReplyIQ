import { MessageSquare, BarChart2, BookOpen, Link, Settings } from "lucide-react";
import { logger } from "@/lib/logger";

export function Sidebar() {
  logger.info("Sidebar", "Sidebar mounted in strict mode");

  return (
    <aside className="w-64 bg-[#050505] border-r border-[#262626] hidden md:flex flex-col">
      <div className="h-12 flex items-center px-4 border-b border-[#262626] bg-[#000000]">
        <span className="text-white font-mono font-bold text-sm tracking-widest uppercase">ReplyOne // SYS</span>
      </div>
      
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        <a href="#" className="flex items-center gap-3 px-3 py-2 bg-[#171717] text-white border-l-2 border-white transition-colors">
          <MessageSquare className="w-4 h-4" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase">Active_Inbox</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#737373] hover:bg-[#0A0A0A] hover:text-white transition-colors border-l-2 border-transparent">
          <BarChart2 className="w-4 h-4" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase">Telemetry</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#737373] hover:bg-[#0A0A0A] hover:text-white transition-colors border-l-2 border-transparent">
          <BookOpen className="w-4 h-4" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase">Knowledge_Base</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#737373] hover:bg-[#0A0A0A] hover:text-white transition-colors border-l-2 border-transparent">
          <Link className="w-4 h-4" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase">Network_Relays</span>
        </a>
      </nav>

      <div className="p-2 border-t border-[#262626] bg-[#000000]">
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-[#737373] hover:text-white transition-colors">
          <Settings className="w-4 h-4" />
          <span className="text-xs font-mono font-bold tracking-wider uppercase">Config</span>
        </a>
      </div>
    </aside>
  );
}