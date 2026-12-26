import { AuthProvider, RequireAuth } from "@operonstudio/auth";
import {
  ErrorState,
  LoadingScreen,
  Toaster,
  TopProgressBar,
} from "@operonstudio/ui";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { HOMEPAGE_URL } from "#/common/consoles";
import { OnboardingGate } from "#/modules/onboarding";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";

export const RootDocument = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <head>
      <HeadContent />
    </head>
    <body>
      <AuthProvider>
        <RequireAuth
          homepageUrl={HOMEPAGE_URL}
          fallback={<LoadingScreen label="Opening Analytics" />}
          renderError={(retry) => <ErrorState onRetry={retry} />}
        >
          <TopProgressBar />
          <Toaster />
          <OnboardingGate>{children}</OnboardingGate>
        </RequireAuth>
      </AuthProvider>
      <TanStackDevtools
        config={{ position: "bottom-right", hideUntilHover: true }}
        plugins={[
          { name: "Tanstack Router", render: <TanStackRouterDevtoolsPanel /> },
          TanStackQueryDevtools,
        ]}
      />
      <Scripts />
    </body>
  </html>
);
