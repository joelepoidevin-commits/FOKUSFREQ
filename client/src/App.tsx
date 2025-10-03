import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CelebrationLayer } from "@/components/CelebrationLayer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MobileNavBar } from "@/components/MobileNavBar";
import Home from "@/pages/Home";
import CalendarPage from "@/pages/CalendarPage";
import Analytics from "@/pages/Analytics";
import Goals from "@/pages/Goals";
import GoalDetail from "@/pages/GoalDetail";
import Categories from "@/pages/Categories";
import CategoryDetail from "@/pages/CategoryDetail";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/calendar" component={CalendarPage} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/goals/:id" component={GoalDetail} />
        <Route path="/goals" component={Goals} />
        <Route path="/categories/:id" component={CategoryDetail} />
        <Route path="/categories" component={Categories} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
      <MobileNavBar />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <CelebrationLayer />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
