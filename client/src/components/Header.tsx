import { Bell, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  user: any;
}

export default function Header({ user }: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 glass border-b border-white/10">
      <div className="flex items-center justify-between px-4 py-3 max-w-md mx-auto md:max-w-6xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">FountFit</span>
        </div>
        
        {/* Header Actions */}
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            className="p-2 rounded-xl hover:bg-white/10 relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full"></span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="p-2 rounded-xl hover:bg-white/10"
          >
            <img 
              src="https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=100&h=100&fit=crop&crop=face" 
              alt={user?.name || "User profile"}
              className="w-7 h-7 rounded-full object-cover"
            />
          </Button>
        </div>
      </div>
    </header>
  );
}
