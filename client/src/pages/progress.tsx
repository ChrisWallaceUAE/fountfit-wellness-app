import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BarChart3, Activity, Apple, Moon, Brain, Pill } from "lucide-react";
import { useLocation } from "wouter";

interface ProgressProps {
  user: any;
}

export default function Progress({ user }: ProgressProps) {
  const [, setLocation] = useLocation();

  // Fetch user plans for progress tracking
  const { data: plans = [] } = useQuery({
    queryKey: ['/api/users', user.id, 'plans'],
    enabled: !!user?.id,
  });

  // Calculate weekly stats
  const thisWeekPlans = plans.slice(0, 7); // Last 7 plans
  const completedPlans = thisWeekPlans.filter((plan: any) => plan.completed).length;
  const weeklyCompletionRate = thisWeekPlans.length > 0 ? Math.round((completedPlans / thisWeekPlans.length) * 100) : 0;
  const totalHabitsThisWeek = thisWeekPlans.reduce((acc: number, plan: any) => acc + (plan.completionPercentage || 0), 0) / thisWeekPlans.length;

  // Category performance (mock data for now since we don't have detailed habit tracking per category)
  const categoryPerformance = [
    { category: 'Movement', icon: Activity, color: 'orange', percentage: 95 },
    { category: 'Nutrition', icon: Apple, color: 'green', percentage: 87 },
    { category: 'Sleep', icon: Moon, color: 'indigo', percentage: 92 },
    { category: 'Mindset', icon: Brain, color: 'purple', percentage: 73 },
    { category: 'Supplements', icon: Pill, color: 'blue', percentage: 89 },
  ];

  return (
    <div className="space-y-6 py-6 screen-enter">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          className="p-2 rounded-xl hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold">Your Progress</h1>
      </div>

      {/* Weekly Summary */}
      <section className="glass rounded-2xl p-6">
        <h2 className="font-semibold mb-4">This Week</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-400 mb-1">{weeklyCompletionRate}%</div>
            <div className="text-sm text-gray-400">Completion Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-400 mb-1">{thisWeekPlans.length}</div>
            <div className="text-sm text-gray-400">Days Active</div>
          </div>
        </div>

        {/* Weekly Chart Placeholder */}
        <div className="h-40 glass rounded-xl flex items-center justify-center">
          <div className="text-center text-gray-400">
            <BarChart3 className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">Weekly progress visualization</p>
            <p className="text-xs mt-1">Charts coming soon!</p>
          </div>
        </div>
      </section>

      {/* Category Breakdown */}
      <section className="space-y-4">
        <h2 className="font-semibold">Category Performance</h2>
        
        <div className="space-y-3">
          {categoryPerformance.map((category) => {
            const IconComponent = category.icon;
            return (
              <div key={category.category} className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 bg-${category.color}-500/10 rounded-lg flex items-center justify-center`}>
                      <IconComponent className={`w-4 h-4 text-${category.color}-400`} />
                    </div>
                    <span className="font-medium">{category.category}</span>
                  </div>
                  <span className="text-emerald-400 font-semibold">{category.percentage}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className={`bg-gradient-to-r from-${category.color}-400 to-${category.color}-500 h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${category.percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Streaks */}
      <section className="space-y-4">
        <h2 className="font-semibold">Current Streaks</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-emerald-400 mb-1">{user.currentStreak || 0}</div>
            <div className="text-sm text-gray-400">Days overall</div>
          </div>
          <div className="glass rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-orange-400 mb-1">12</div>
            <div className="text-sm text-gray-400">Exercise streak</div>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="space-y-4">
        <h2 className="font-semibold">Recent Activity</h2>
        <div className="space-y-2">
          {thisWeekPlans.slice(0, 5).map((plan: any, index: number) => (
            <div key={plan.id} className="glass rounded-xl p-3 flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">Day {index + 1}</div>
                <div className="text-xs text-gray-400">{new Date(plan.date).toLocaleDateString()}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-emerald-400">{plan.completionPercentage || 0}%</div>
                <div className="text-xs text-gray-400">Complete</div>
              </div>
            </div>
          ))}
          
          {thisWeekPlans.length === 0 && (
            <div className="glass rounded-xl p-4 text-center text-gray-400">
              <p className="text-sm">No recent activity found.</p>
              <p className="text-xs mt-1">Start completing your daily plans to see progress!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
