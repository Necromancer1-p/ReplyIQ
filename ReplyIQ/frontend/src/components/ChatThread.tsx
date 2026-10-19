"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Send, Terminal, ShieldAlert } from "lucide-react";
import { logger } from "@/lib/logger";

interface ChatProps {
  chat: {
    id: string;
    name: string;
    channel: string;
    status: string;
  };
}

const INITIAL_MESSAGES = [
  { id: 1, sender: "customer", text: "Hi, I am looking for the blue denim jacket I saw on your Instagram.", time: "10:35:12" },
  { id: 2, sender: "ai", text: "Hello! I can help with that. Are you referring to the 'Vintage Wash Denim Jacket' or the 'Classic Navy Jacket'?", time: "10:35:14" },
  { id: 3, sender: "customer", text: "The vintage wash one. Do you have it in size Medium?", time: "10:40:05" },
  { id: 4, sender: "ai", text: "Let me check our inventory for you. Yes, we currently have 3 items left in size Medium. Would you like me to share the direct checkout link?", time: "10:41:22" },
  { id: 5, sender: "customer", text: "How much is it with shipping to Delhi?", time: "10:42:01" },
];

export function ChatThread({ chat }: ChatProps) {
  // If the status is MANUAL_REQ, automatically start in override mode
  const [isHumanControl, setIsHumanControl] = useState(chat.status === "MANUAL_REQ");
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");

  const handleSendMessage = () => {
    if (inputText.trim() === "") return;

    const date = new Date();
    const timeString = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;

    const newMessage = {
      id: messages.length + 1,
      sender: "agent",
      text: inputText,
      time: timeString,
    };

    setMessages([...messages, newMessage]);
    setInputText("");
    logger.info("ChatThread", `Payload sent to ${chat.id}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050B14]">
      {/* Strict Telemetry Header */}
      <div className="h-12 border-b border-[#1E2D40] flex items-center justify-between px-4 bg-[#0A121F]">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 ${isHumanControl ? 'bg-[#1E6FE8]' : 'bg-[#00E676] animate-pulse'}`}></div>
          <span className="text-white font-mono text-xs tracking-tight uppercase">ID: {chat.id} // {chat.name}</span>
          <span className="text-[#64748B] text-[10px] uppercase font-bold tracking-wider border-l border-[#1E2D40] pl-3 ml-1">{chat.channel}</span>
        </div>
        
        {/* Terminal Status Box */}
        <div className={`px-2 py-1 text-[10px] font-bold font-mono uppercase border ${isHumanControl ? 'text-[#1E6FE8] border-[#1E6FE8]/30 bg-[#1E6FE8]/10' : 'text-[#00E676] border-[#00E676]/30 bg-[#00E676]/10'}`}>
          {isHumanControl ? 'SYS: MANUAL OVERRIDE' : 'SYS: AI AUTO'}
        </div>
      </div>

      {/* Dense Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isCustomer = msg.sender === "customer";
          const isAI = msg.sender === "ai";
          const isAgent = msg.sender === "agent";
          const isOurs = !isCustomer;

          return (
            <div key={msg.id} className={`flex gap-3 ${isOurs ? "flex-row-reverse" : ""}`}>
              <Avatar className="w-7 h-7 rounded-sm shrink-0 border border-[#1E2D40]">
                <AvatarFallback 
                  className={`rounded-sm text-xs font-mono font-bold ${isCustomer ? "bg-[#0A121F] text-[#64748B]" : (isAgent ? "bg-[#1E6FE8]/20 text-[#1E6FE8]" : "bg-[#00E676]/20 text-[#00E676]")}`}
                >
                  {isCustomer ? "C" : (isAgent ? "H" : "AI")}
                </AvatarFallback>
              </Avatar>
              <div className={`flex flex-col ${isOurs ? "items-end" : "items-start"} max-w-[75%]`}>
                <div 
                  className={`p-2.5 text-sm rounded-sm ${
                    isCustomer 
                      ? "bg-[#0A121F] text-[#E2E8F0] border border-[#1E2D40]" 
                      : (isAgent ? "bg-[#1E6FE8]/10 text-white border border-[#1E6FE8]/30" : "bg-[#00E676]/10 text-[#E2E8F0] border border-[#00E676]/30")
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] font-mono text-[#64748B] mt-1 uppercase">{msg.time}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Command Input Area */}
      <div className="p-3 bg-[#050B14] border-t border-[#1E2D40]">
        
        {!isHumanControl && (
          <div className="flex items-center justify-between p-3 bg-[#1A1500] border border-[#FF9100]/30 rounded-sm mb-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-4 h-4 text-[#FF9100]" />
              <span className="text-xs text-[#FF9100] font-mono tracking-tight">AI COPILOT ACTIVE. MANUAL OVERRIDE REQUIRED FOR HUMAN INPUT.</span>
            </div>
            <Button 
              onClick={() => setIsHumanControl(true)}
              className="bg-[#FF9100] hover:bg-[#D97706] text-black font-bold text-xs rounded-sm h-8 px-4"
            >
              OVERRIDE
            </Button>
          </div>
        )}

        <div className={`flex gap-2 ${!isHumanControl ? "opacity-30 pointer-events-none" : ""}`}>
          <div className="flex-1 flex items-center bg-[#0A121F] border border-[#1E2D40] rounded-sm px-3 focus-within:border-[#1E6FE8] transition-colors">
            <Terminal className="w-4 h-4 text-[#64748B] mr-2" />
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!isHumanControl}
              placeholder={isHumanControl ? "Enter payload..." : "Awaiting manual override..."} 
              className="flex-1 bg-transparent text-white text-sm py-2.5 focus:outline-none font-sans"
            />
          </div>
          <Button 
            onClick={handleSendMessage}
            disabled={!isHumanControl} 
            className="bg-[#1E6FE8] hover:bg-[#1557B0] w-10 h-10 rounded-sm flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}