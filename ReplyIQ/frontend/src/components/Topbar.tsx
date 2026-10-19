import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bell } from "lucide-react";
import { logger } from "@/lib/logger";

export function Topbar() {
  logger.info("Topbar", "Topbar component rendered");
  return (
    <header className="h-16 bg-[#0D1B2A] border-b border-[#2D3F56] flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {/* Mock Shop Indicator */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-white flex items-center justify-center text-[#0D1B2A] font-bold text-xs">
            MS
          </div>
          <span className="text-white font-semibold text-sm">My Shop</span>
        </div>
        
        <div className="h-4 w-px bg-[#2D3F56] mx-2"></div>
        
        {/* Channel Status Pills */}
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20">
            WhatsApp Live
          </Badge>
          <Badge variant="outline" className="bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20">
            Instagram Live
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-[#94A3B8] hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#EF4444] rounded-full"></span>
        </button>
        
        <Avatar className="w-8 h-8 border border-[#2D3F56]">
          <AvatarImage src="" />
          <AvatarFallback className="bg-[#1E6FE8] text-white text-xs">PG</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}