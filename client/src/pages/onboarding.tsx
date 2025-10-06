import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, Target, TrendingDown, TrendingUp, Battery, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OnboardingProps {
  onComplete: (user: any) => void;
}

interface OnboardingData {
  name: string;
  email: string;
  goal: string;
  preferences: any;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    name: "",
    email: "",
    goal: "",
    preferences: {
      exerciseExperience: "",
      timeAvailability: "",
      dietaryRestrictions: "",
      healthConditions: ""
    }
  });
  const { toast } = useToast();

  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest("POST", "/api/users", userData);
      return response.json();
    },
    onSuccess: (user) => {
      onComplete(user);
      toast({
        title: "Welcome to FountFit!",
        description: "Your personalized wellness journey begins now.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create your profile. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleGoalSelect = (goal: string) => {
    setFormData(prev => ({ ...prev, goal }));
  };

  const handleNextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleComplete = () => {
    if (!formData.name || !formData.email || !formData.goal) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createUserMutation.mutate({
      ...formData,
      onboardingCompleted: true,
      currentStreak: 0,
      totalHabits: 0,
      successRate: 0
    });
  };

  const goalOptions = [
    {
      id: "weight-loss",
      title: "Lose Weight",
      description: "Sustainable weight management",
      icon: TrendingDown,
      color: "red"
    },
    {
      id: "muscle-gain",
      title: "Build Muscle",
      description: "Strength and muscle development",
      icon: TrendingUp,
      color: "emerald"
    },
    {
      id: "energy",
      title: "Boost Energy",
      description: "Feel more energized daily",
      icon: Battery,
      color: "yellow"
    },
    {
      id: "stress",
      title: "Reduce Stress",
      description: "Better mental wellbeing",
      icon: Heart,
      color: "purple"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col justify-center py-8 px-4">
      <div className="max-w-md mx-auto w-full space-y-8 animate-slide-up">
        
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome to FountFit</h1>
              <p className="text-gray-400 max-w-sm mx-auto">Let's create your personalized wellness profile.</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="mt-2"
                />
              </div>
            </div>

            <Button 
              onClick={handleNextStep} 
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              disabled={!formData.name || !formData.email}
            >
              Continue
            </Button>
          </>
        )}

        {/* Step 2: Goal Selection */}
        {step === 2 && (
          <>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">What's your main wellness goal?</h1>
              <p className="text-gray-400 max-w-sm mx-auto">We'll personalize your daily plans based on what matters most to you.</p>
            </div>

            <div className="space-y-3">
              {goalOptions.map((option) => {
                const IconComponent = option.icon;
                const isSelected = formData.goal === option.id;
                
                return (
                  <button
                    key={option.id}
                    onClick={() => handleGoalSelect(option.id)}
                    className={`w-full p-4 rounded-2xl glass hover:border-emerald-400 transition-all text-left group ${
                      isSelected ? 'border-emerald-400 bg-emerald-500/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 bg-${option.color}-500/10 rounded-xl flex items-center justify-center group-hover:bg-${option.color}-500/20 transition-colors`}>
                        <IconComponent className={`w-6 h-6 text-${option.color}-400`} />
                      </div>
                      <div>
                        <h3 className="font-medium">{option.title}</h3>
                        <p className="text-sm text-gray-400">{option.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button 
              onClick={handleNextStep} 
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              disabled={!formData.goal}
            >
              Continue
            </Button>
          </>
        )}

        {/* Step 3: Preferences */}
        {step === 3 && (
          <>
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold tracking-tight">Tell us about yourself</h1>
              <p className="text-gray-400 max-w-sm mx-auto">This helps us create better recommendations for you.</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="experience">Exercise Experience</Label>
                <select
                  className="w-full mt-2 p-3 rounded-xl glass border border-white/10 focus:border-emerald-400 focus:outline-none"
                  value={formData.preferences.exerciseExperience}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    preferences: { ...prev.preferences, exerciseExperience: e.target.value }
                  }))}
                >
                  <option value="">Select your level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <Label htmlFor="time">Available Time per Day</Label>
                <select
                  className="w-full mt-2 p-3 rounded-xl glass border border-white/10 focus:border-emerald-400 focus:outline-none"
                  value={formData.preferences.timeAvailability}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    preferences: { ...prev.preferences, timeAvailability: e.target.value }
                  }))}
                >
                  <option value="">Select time available</option>
                  <option value="15-30min">15-30 minutes</option>
                  <option value="30-60min">30-60 minutes</option>
                  <option value="60min+">60+ minutes</option>
                </select>
              </div>

              <div>
                <Label htmlFor="dietary">Dietary Restrictions (Optional)</Label>
                <Input
                  id="dietary"
                  type="text"
                  placeholder="e.g., vegetarian, gluten-free"
                  value={formData.preferences.dietaryRestrictions}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    preferences: { ...prev.preferences, dietaryRestrictions: e.target.value }
                  }))}
                  className="mt-2"
                />
              </div>
            </div>

            <Button 
              onClick={handleNextStep} 
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
            >
              Continue
            </Button>
          </>
        )}

        {/* Step 4: Complete */}
        {step === 4 && (
          <>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">You're all set!</h1>
              <p className="text-gray-400 max-w-sm mx-auto">Your personalized wellness journey is about to begin.</p>
            </div>

            <div className="glass rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-center">Your Profile Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Name:</span>
                  <span>{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Goal:</span>
                  <span className="capitalize">{formData.goal.replace('-', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Experience:</span>
                  <span className="capitalize">{formData.preferences.exerciseExperience}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Time Available:</span>
                  <span>{formData.preferences.timeAvailability}</span>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleComplete} 
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              disabled={createUserMutation.isPending}
            >
              {createUserMutation.isPending ? "Creating Profile..." : "Start My Journey"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
