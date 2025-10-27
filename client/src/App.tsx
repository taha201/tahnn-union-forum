import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import Chat from "@/pages/Chat";
import Forum from "@/pages/Forum";
import Reports from "@/pages/Reports";
import UnionStructure from "@/pages/UnionStructure";
import Members from "@/pages/Members";
import Profile from "@/pages/Profile";
import CodeShowcase from "@/pages/CodeShowcase";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/chat"} component={Chat} />
      <Route path={"/forum"} component={Forum} />
      <Route path={"/reports"} component={Reports} />
      <Route path={"/union"} component={UnionStructure} />
      <Route path={"/members"} component={Members} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/code"} component={CodeShowcase} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

