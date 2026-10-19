import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { logger } from "@/lib/logger";

// Mock Data
const CONVERSATIONS = [
  {
    id: "1",
    customerName: "Rahul Sharma",
    channel: "WhatsApp",
    time: "10:42 AM",
    preview: "How much for the blue denim jacket?",
    status: "ai_handling",
    unread: true,
  },
  {
    id: "2",
    customerName: "Priya Patel",
    channel: "Instagram",
    time: "09:15 AM",
    preview: "My order hasn't arrived yet. Can you check?",
    status: "awaiting_human",
    unread: true,
  },
  {
    id: "3",
    customerName: "Amit Kumar",
    channel: "Website",
    time: "Yesterday",
    preview: "Do you deliver to Hisar?",
    status: "resolved",
    unread: false,
  },
  {
    id: "4",
    customerName: "Neha Singh",
    channel: "WhatsApp",
    time: "Yesterday",
    preview: "Thanks, I will place the order now.",
    status: "ai_handling",
    unread: false,
  }
];

export function ConversationList() {
  logger.info("ConversationList", "Rendering conversation list");

  return (
    <div className="flex flex-col h-full bg-[#0A1628]">
      {/* Channel Filters */}
      <div className="flex items-center gap-2 p-4 border-b border-[#2D3F56] overflow-x-auto hide-scrollbar">
        <button className="px-3 py-1.5 rounded-full bg-[#1E6FE8] text-white text-xs font-medium whitespace-nowrap">
          All
        </button>
        <button className="px-3 py-1.5 rounded-full bg-[#1A2940] text-[#94A3B8] hover:text-white text-xs font-medium whitespace-nowrap transition-colors">
          WhatsApp
        </button>
        <button className="px-3 py-1.5 rounded-full bg-[#1A2940] text-[#94A3B8] hover:text-white text-xs font-medium whitespace-nowrap transition-colors">
          Instagram
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {CONVERSATIONS.map((chat) => (
          <div 
            key={chat.id} 
            className={`p-4 border-b border-[#2D3F56] cursor-pointer hover:bg-[#1A2940] transition-colors relative ${chat.unread ? 'bg-[#1E6FE8]/5' : ''}`}
          >
            {/* Unread Indicator Line */}
            {chat.unread && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#1E6FE8]"></div>
            )}

            <div className="flex gap-3">
              <Avatar className="w-10 h-10 border border-[#2D3F56]">
                <AvatarFallback className="bg-[#1A2940] text-white text-xs">
                  {chat.customerName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-sm truncate ${chat.unread ? 'text-white font-semibold' : 'text-[#e2e8f0] font-medium'}`}>
                    {chat.customerName}
                  </span>
                  <span className="text-xs text-[#94A3B8] whitespace-nowrap ml-2">
                    {chat.time}
                  </span>
                </div>
                
                <p className={`text-xs truncate mb-2 ${chat.unread ? 'text-[#e2e8f0]' : 'text-[#94A3B8]'}`}>
                  {chat.preview}
                </p>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#94A3B8] font-semibold">
                    {chat.channel}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[#4A5568]"></span>
                  {chat.status === "ai_handling" && (
                    <Badge variant="outline" className="text-[10px] h-5 bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20">AI Handled</Badge>
                  )}
                  {chat.status === "awaiting_human" && (
                    <Badge variant="outline" className="text-[10px] h-5 bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20">Needs Attention</Badge>
                  )}
                  {chat.status === "resolved" && (
                    <Badge variant="outline" className="text-[10px] h-5 bg-[#4A5568]/30 text-[#94A3B8] border-transparent">Resolved</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}