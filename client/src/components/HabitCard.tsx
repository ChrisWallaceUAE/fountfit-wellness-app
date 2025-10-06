import { Activity, Apple, Pill, Moon, Brain, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HabitCardProps {
  category: string;
  title: string;
  description: string;
  icon: string;
  iconColor: string;
  completed: boolean;
  onToggle: (completed: boolean) => void;
  completedAt?: string;
}

export default function HabitCard({ 
  category, 
  title, 
  description, 
  icon, 
  iconColor, 
  completed, 
  onToggle,
  completedAt 
}: HabitCardProps) {
  const iconComponents = {
    activity: Activity,
    apple: Apple,
    pill: Pill,
    moon: Moon,
    brain: Brain,
  };

  const IconComponent = iconComponents[icon as keyof typeof iconComponents] || Activity;

  const colorVariants = {
    orange: { bg: 'bg-orange-500/10', text: 'text-orange-400' },
    green: { bg: 'bg-green-500/10', text: 'text-green-400' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
    indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400' },
  };

  const colors = colorVariants[iconColor as keyof typeof colorVariants] || colorVariants.orange;

  return (
    <div className="habit-card glass rounded-2xl p-4 transition-all duration-200">
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center shrink-0`}>
          <IconComponent className={`w-6 h-6 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">{title}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggle(!completed)}
              className={`w-6 h-6 p-0 rounded-full ${
                completed 
                  ? 'bg-emerald-500 hover:bg-emerald-600' 
                  : 'border-2 border-white/20 hover:border-emerald-400'
              }`}
            >
              {completed && <Check className="w-3 h-3 text-white" />}
            </Button>
          </div>
          <p className="text-sm text-gray-400 mb-2">{description}</p>
          {(completed && completedAt) && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>Completed at {new Date(completedAt).toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit' 
              })}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
