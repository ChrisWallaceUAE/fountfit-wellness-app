import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import Chat from "@/pages/chat";
import Progress from "@/pages/progress";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";

function Router() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    // Check if user has completed onboarding
    const onboardingStatus = localStorage.getItem('fountfit_onboarded');
    const userData = localStorage.getItem('fountfit_user');
    
    if (onboardingStatus === 'true' && userData) {
      setIsOnboarded(true);
      setCurrentUser(JSON.parse(userData));
    }
  }, []);

  const handleOnboardingComplete = (user: any) => {
    setCurrentUser(user);
    setIsOnboarded(true);
    localStorage.setItem('fountfit_onboarded', 'true');
    localStorage.setItem('fountfit_user', JSON.stringify(user));
  };

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header user={currentUser} />
      <main className="pt-16 px-4 max-w-md mx-auto md:max-w-6xl">
        <Switch>
          <Route path="/" component={() => <Dashboard user={currentUser} />} />
          <Route path="/chat" component={() => <Chat user={currentUser} />} />
          <Route path="/progress" component={() => <Progress user={currentUser} />} />
          <Route component={() => <Dashboard user={currentUser} />} />
        </Switch>
      </main>
      <BottomNavigation />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
