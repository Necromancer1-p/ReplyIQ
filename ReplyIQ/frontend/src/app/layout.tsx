import type { Metadata } from "next";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReplyOne",
  description: "Unified AI Customer Support Aggregator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased text-[#EDEDED] bg-[#000000] overflow-hidden flex h-screen selection:bg-white selection:text-black">
        <TooltipProvider delay={0}>
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0">
            <Topbar />
            <main className="flex-1 overflow-hidden">
              {children}
            </main>
          </div>
        </TooltipProvider>
      </body>
    </html>
  );
}