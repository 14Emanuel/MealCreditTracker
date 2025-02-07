import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Users, Home, Receipt, LogOut, CreditCard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface SubscriptionStatus {
  isActive: boolean;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { logoutMutation } = useAuth();
  const [location] = useLocation();

  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ["/api/subscription/status"],
  });

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/workers", label: "Workers", icon: Users },
    { href: "/transactions", label: "Transactions", icon: Receipt },
    {
      href: "/subscription",
      label: subscriptionStatus?.isActive ? "Subscription Active" : "Subscribe Now",
      icon: CreditCard,
      highlight: !subscriptionStatus?.isActive,
    },
  ];

  return (
    <div className="min-h-screen flex">
      <nav className="w-64 border-r bg-background p-4">
        <div className="space-y-4">
          <div className="px-3 py-2">
            <h2 className="mb-2 px-4 text-lg font-semibold">
              dahir!
            </h2>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={location === item.href ? "secondary" : "ghost"}
                      className={cn("w-full justify-start", {
                        "bg-secondary": location === item.href,
                        "animate-pulse text-primary": item.highlight,
                      })}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="px-3 py-2">
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </nav>
      <main className="flex-1 overflow-y-auto">
        {!subscriptionStatus?.isActive && location !== "/subscription" && (
          <div className="bg-primary/10 p-4">
            <p className="text-sm text-center">
              Please{" "}
              <Link
                href="/subscription"
                className="text-primary font-medium"
              >
                subscribe
              </Link>{" "}
              to access all features
            </p>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}