import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import ProgressRing from "@/components/ProgressRing";
import HabitCard from "@/components/HabitCard";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DashboardProps {
  user: any;
}

export default function Dashboard({ user }: DashboardProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  // Generate daily plan if it doesn't exist
  const generatePlanMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/plans/generate", {
        userId: user.id,
        date: today
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/plans', user.id, today] });
    }
  });

  // Fetch today's plan
  const { data: dailyPlan, isLoading } = useQuery({
    queryKey: ['/api/plans', user.id, today],
    enabled: !!user?.id,
  });

  // Fetch habit completions
  const { data: habitCompletions = [] } = useQuery({
    queryKey: ['/api/habits', user.id, today],
    enabled: !!user?.id,
  });

  // Auto-generate plan on first load
  useEffect(() => {
    if (user?.id && !dailyPlan && !isLoading && !generatePlanMutation.isPending) {
      generatePlanMutation.mutate();
    }
  }, [user?.id, dailyPlan, isLoading]);

  // Complete habit mutation
  const completeHabitMutation = useMutation({
    mutationFn: async ({ category, habitName, completed }: any) => {
      const response = await apiRequest("POST", "/api/habits/complete", {
        userId: user.id,
        planId: dailyPlan?.id,
        category,
        habitName,
        completed
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits', user.id, today] });
      toast({
        title: "Great job!",
        description: "Habit completed successfully.",
      });
    }
  });

  const handleHabitToggle = (category: string, habitName: string, completed: boolean) => {
    completeHabitMutation.mutate({ category, habitName, completed });
  };

  const handleChatWithCoach = () => {
    setLocation("/chat");
  };

  if (isLoading || generatePlanMutation.isPending) {
    return (
      <div className="space-y-6 py-6">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap className="w-10 h-10 text-white animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Generating Your Daily Plan</h2>
          <p className="text-gray-400">Our AI is creating a personalized wellness plan just for you<span className="loading-dots"></span></p>
        </div>
      </div>
    );
  }

  if (!dailyPlan) {
    return (
      <div className="space-y-6 py-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Unable to Generate Plan</h2>
          <p className="text-gray-400 mb-4">We couldn't create your daily plan. Please try again.</p>
          <Button onClick={() => generatePlanMutation.mutate()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const completedHabits = habitCompletions.filter((h: any) => h.completed).length;
  const totalHabits = 5; // movement, nutrition, supplements, sleep, mindset
  const completionPercentage = Math.round((completedHabits / totalHabits) * 100);

  const plan = dailyPlan.plan;

  return (
    <div className="space-y-6 py-6 screen-enter">
      
      {/* Welcome Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Good morning, {user.name}</h1>
            <p className="text-gray-400">Ready to make today count?</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-400">{user.currentStreak || 0}</div>
            <div className="text-xs text-gray-400">Day streak</div>
          </div>
        </div>

        {/* Daily Progress Ring */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Today's Progress</h2>
            <span className="text-sm text-gray-400">{completionPercentage}% complete</span>
          </div>
          
          <ProgressRing 
            percentage={completionPercentage} 
            completedHabits={completedHabits}
            totalHabits={totalHabits}
          />
        </div>
      </section>

      {/* Today's Plan */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Today's Plan</h2>
          <Button 
            variant="ghost" 
            className="text-emerald-400 hover:text-emerald-300"
            onClick={() => generatePlanMutation.mutate()}
          >
            Regenerate Plan
          </Button>
        </div>

        <div className="space-y-3">
          {/* Movement Card */}
          <HabitCard
            category="movement"
            title={plan.movement?.activity || "Morning Exercise"}
            description={`${plan.movement?.duration} • ${plan.movement?.intensity} intensity`}
            icon="activity"
            iconColor="orange"
            completed={habitCompletions.some((h: any) => h.category === 'movement' && h.completed)}
            onToggle={(completed) => handleHabitToggle('movement', plan.movement?.activity, completed)}
          />

          {/* Nutrition Card */}
          <HabitCard
            category="nutrition"
            title="Balanced Nutrition"
            description={plan.nutrition?.meals?.lunch || "Protein-rich meals"}
            icon="apple"
            iconColor="green"
            completed={habitCompletions.some((h: any) => h.category === 'nutrition' && h.completed)}
            onToggle={(completed) => handleHabitToggle('nutrition', 'Balanced Nutrition', completed)}
          />

          {/* Supplements Card */}
          <HabitCard
            category="supplements"
            title="Daily Supplements"
            description={plan.supplements?.recommended?.[0]?.name || "Essential vitamins"}
            icon="pill"
            iconColor="blue"
            completed={habitCompletions.some((h: any) => h.category === 'supplements' && h.completed)}
            onToggle={(completed) => handleHabitToggle('supplements', 'Daily Supplements', completed)}
          />

          {/* Sleep Card */}
          <HabitCard
            category="sleep"
            title="Quality Sleep"
            description={`${plan.sleep?.targetHours || 8} hours • ${plan.sleep?.bedtime || '10:30 PM'}`}
            icon="moon"
            iconColor="indigo"
            completed={habitCompletions.some((h: any) => h.category === 'sleep' && h.completed)}
            onToggle={(completed) => handleHabitToggle('sleep', 'Quality Sleep', completed)}
          />

          {/* Mindset Card */}
          <HabitCard
            category="mindset"
            title={plan.mindset?.practice || "Meditation"}
            description={`${plan.mindset?.duration || '10 minutes'} • ${plan.mindset?.focus || 'Mindfulness'}`}
            icon="brain"
            iconColor="purple"
            completed={habitCompletions.some((h: any) => h.category === 'mindset' && h.completed)}
            onToggle={(completed) => handleHabitToggle('mindset', plan.mindset?.practice, completed)}
          />
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400 mb-1">{user.totalHabits || 0}</div>
          <div className="text-sm text-gray-400">Total habits</div>
        </div>
        <div className="glass rounded-2xl p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400 mb-1">{user.successRate || 0}%</div>
          <div className="text-sm text-gray-400">Success rate</div>
        </div>
      </section>

      {/* AI Coach Suggestion */}
      <section className="glass rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-medium">AI Coach Insight</h3>
              <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 text-xs rounded-full">New</span>
            </div>
            <p className="text-sm text-gray-300 mb-3">
              {plan.movement?.tips?.[0] || "Great job staying consistent! Keep up the excellent work with your wellness routine."}
            </p>
            <Button 
              variant="ghost" 
              className="text-emerald-400 hover:text-emerald-300 p-0"
              onClick={handleChatWithCoach}
            >
              Chat with Coach →
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
