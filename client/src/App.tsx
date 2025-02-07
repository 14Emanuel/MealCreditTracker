import { QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import { Layout } from "@/components/layout";

import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import WorkersPage from "@/pages/workers";
import TransactionsPage from "@/pages/transactions";
import NotFound from "@/pages/not-found";
import SubscriptionPage from "@/pages/subscription";

function ProtectedPage({ component: Component }: { component: () => React.JSX.Element }) {
  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={() => <ProtectedPage component={HomePage} />} />
      <ProtectedRoute path="/workers" component={() => <ProtectedPage component={WorkersPage} />} />
      <ProtectedRoute path="/transactions" component={() => <ProtectedPage component={TransactionsPage} />} />
      <ProtectedRoute path="/subscription" component={() => <ProtectedPage component={SubscriptionPage} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;