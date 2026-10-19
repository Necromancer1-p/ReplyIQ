import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bot, Send, User, Zap } from "lucide-react";
import { logger } from "@/lib/logger";

const MESSAGES = [
  { id: 1, sender: "customer", text: "Hi, I am looking for the blue denim jacket I saw on your Instagram.", time: "10:35 AM" },
  { id: 2, sender: "ai", text: "Hello! I can help with that. Are you referring to the 'Vintage Wash Denim Jacket' or the 'Classic Navy Jacket'?", time: "10:35 AM" },
  { id: 3, sender: "customer", text: "The vintage wash one. Do you have it in size Medium?", time: "10:40 AM" },
  { id: 4, sender: "ai", text: "Let me check our inventory for you. Yes, we currently have 3 items left in size Medium. Would you like me to share the direct checkout link?", time: "10:41 AM" },
  { id: 5, sender: "customer", text: "How much is it with shipping to Delhi?", time: "10:42 AM" },
];

export function ChatThread() {
  logger.info("ChatThread", "Rendering chat thread for active conversation");

  return (
    <div className="flex flex-col h-full bg-[#0D1B2A]">
      {/* Thread Header */}
      <div className="h-16 border-b border-[#2D3F56] flex items-center justify-between px-6 bg-[#0A1628]">
        <div className="flex items-center gap-4">
          <Avatar className="w-10 h-10 border border-[#2D3F56]">
            <AvatarFallback className="bg-[#1A2940] text-white">RS</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-white font-semibold text-sm">Rahul Sharma</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
              <span className="text-xs text-[#94A3B8]">Active on WhatsApp</span>
            </div>
          </div>
        </div>
        
        {/* Status Indicator */}
        <div className="flex items-center gap-2 bg-[#10B981]/10 px-3 py-1.5 rounded-full border border-[#10B981]/20">
          <Bot className="w-4 h-4 text-[#10B981]" />
          <span className="text-xs font-medium text-[#10B981]">AI is handling</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {MESSAGES.map((msg) => {
          const isCustomer = msg.sender === "customer";
          return (
            <div key={msg.id} className={`flex gap-4 ${isCustomer ? "flex-row-reverse" : ""}`}>
              <Avatar className="w-8 h-8 mt-1 shrink-0 border border-[#2D3F56]">
                <AvatarFallback className={isCustomer ? "bg-[#1E6FE8] text-white" : "bg-[#1A2940] text-[#10B981]"}>
                  {isCustomer ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </AvatarFallback>
              </Avatar>
              <div className={`flex flex-col ${isCustomer ? "items-end" : "items-start"} max-w-[70%]`}>
                <div 
                  className={`p-3.5 rounded-2xl text-sm shadow-sm ${
                    isCustomer 
                      ? "bg-[#1E6FE8] text-white rounded-tr-sm" 
                      : "bg-[#1A2940] text-[#E2E8F0] border border-[#2D3F56] rounded-tl-sm"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#94A3B8] mt-1.5 px-1">{msg.time}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Composer / Take Over Area */}
      <div className="p-4 bg-[#0A1628] border-t border-[#2D3F56]">
        <div className="flex items-center justify-between p-4 bg-[#1A2940] border border-[#2D3F56] rounded-xl mb-4">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <p className="text-sm text-white font-medium">AI is currently driving this conversation</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">Taking over will pause the AI assistant for this thread.</p>
            </div>
          </div>
          <Button className="bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold">
            Take Over Conversation
          </Button>
        </div>

        {/* Disabled Input Bar */}
        <div className="flex gap-2 opacity-50 pointer-events-none">
          <input 
            type="text" 
            disabled
            placeholder="Click 'Take Over' to reply manually..." 
            className="flex-1 bg-[#0D1B2A] border border-[#2D3F56] text-white text-sm rounded-lg px-4 py-3 focus:outline-none"
          />
          <Button disabled className="bg-[#1E6FE8] w-12 h-12 rounded-lg flex items-center justify-center">
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}