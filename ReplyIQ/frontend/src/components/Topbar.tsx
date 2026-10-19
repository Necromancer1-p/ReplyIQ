import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Activity } from "lucide-react";
import { logger } from "@/lib/logger";

export function Topbar() {
  logger.info("Topbar", "Topbar mounted in strict mode");

  return (
    <header className="h-12 bg-[#000000] border-b border-[#262626] flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-white flex items-center justify-center text-black font-mono font-bold text-[10px]">
            MS
          </div>
          <span className="text-white font-mono font-bold text-xs tracking-wider uppercase">My_Shop</span>
        </div>
        
        <div className="h-4 w-px bg-[#262626] mx-2"></div>
        
        <div className="flex gap-2">
          <span className="text-[9px] font-mono font-bold text-[#00E676] border border-[#00E676]/30 bg-[#00E676]/10 px-2 py-0.5 flex items-center gap-1">
            <Activity className="w-3 h-3" /> WAPP_LIVE
          </span>
          <span className="text-[9px] font-mono font-bold text-[#00E676] border border-[#00E676]/30 bg-[#00E676]/10 px-2 py-0.5 flex items-center gap-1">
            <Activity className="w-3 h-3" /> INSTA_LIVE
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-[#737373] hover:text-white transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-[#FF3D00]"></span>
        </button>
        
        <Avatar className="w-7 h-7 rounded-none border border-[#262626]">
          <AvatarFallback className="bg-[#171717] text-white text-[10px] font-mono font-bold rounded-none">PG</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}