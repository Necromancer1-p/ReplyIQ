import { logger } from "@/lib/logger";

type Conversation = {
  id: string;
  name: string;
  channel: string;
  time: string;
  preview: string;
  status: string;
  unread: boolean;
};

interface Props {
  conversations: Conversation[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function ConversationList({ conversations, activeId, onSelect }: Props) {
  return (
    <div className="flex flex-col h-full bg-[#0A121F]">
      {/* Strict Filters */}
      <div className="flex items-center gap-2 p-3 border-b border-[#1E2D40] overflow-x-auto hide-scrollbar bg-[#050B14]">
        <button className="px-2 py-1 bg-[#1E6FE8] text-white text-[10px] font-mono font-bold uppercase tracking-wider border border-[#1E6FE8]">
          ALL_NETWORKS
        </button>
        <button className="px-2 py-1 bg-transparent text-[#64748B] hover:text-white text-[10px] font-mono font-bold uppercase tracking-wider border border-[#1E2D40] hover:border-[#64748B] transition-colors">
          WHATSAPP
        </button>
        <button className="px-2 py-1 bg-transparent text-[#64748B] hover:text-white text-[10px] font-mono font-bold uppercase tracking-wider border border-[#1E2D40] hover:border-[#64748B] transition-colors">
          INSTAGRAM
        </button>
      </div>

      {/* Dense Rows */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map((chat) => {
          const isActive = activeId === chat.id;
          
          return (
            <div 
              key={chat.id} 
              onClick={() => {
                logger.info("ConversationList", `Switched to chat ${chat.id}`);
                onSelect(chat.id);
              }}
              className={`p-3 border-b border-[#1E2D40] cursor-pointer transition-colors relative 
                ${isActive ? 'bg-[#1E2D40]' : 'hover:bg-[#1E2D40]/50'} 
                ${chat.unread && !isActive ? 'bg-[#1E6FE8]/5' : ''}`}
            >
              {chat.unread && (
                <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#1E6FE8]"></div>
              )}

              <div className="flex flex-col gap-1.5 ml-1">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${chat.unread || isActive ? 'text-white' : 'text-[#94A3B8]'}`}>
                      {chat.name}
                    </span>
                    <span className={`text-[9px] font-mono px-1 border ${isActive ? 'text-white border-white bg-transparent' : 'text-[#64748B] bg-[#050B14] border-[#1E2D40]'}`}>
                      {chat.id}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-[#64748B]">
                    {chat.time}
                  </span>
                </div>
                
                <p className={`text-xs truncate ${chat.unread || isActive ? 'text-[#E2E8F0]' : 'text-[#64748B]'}`}>
                  {chat.preview}
                </p>

                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] uppercase tracking-widest text-[#64748B] font-mono font-bold">
                    {chat.channel}
                  </span>
                  <span className="text-[#334155]">|</span>
                  {chat.status === "AI_AUTO" && (
                    <span className="text-[9px] font-mono font-bold text-[#00E676] tracking-wider">SYS: AI_AUTO</span>
                  )}
                  {chat.status === "MANUAL_REQ" && (
                    <span className="text-[9px] font-mono font-bold text-[#FF9100] tracking-wider">SYS: MANUAL_REQ</span>
                  )}
                  {chat.status === "RESOLVED" && (
                    <span className="text-[9px] font-mono font-bold text-[#64748B] tracking-wider">SYS: RESOLVED</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}