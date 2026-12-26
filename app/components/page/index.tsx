import { useAuth } from "@operonstudio/auth";
import {
  AppShell,
  type AppShellProps,
  consoleNav,
  useQuickLinks,
} from "@operonstudio/ui";
import { Link, useLocation } from "@tanstack/react-router";
import { CONSOLE_URLS, HOMEPAGE_URL } from "#/common/consoles";
import { useScopeLevels } from "#/common/scope";
import { operonApiClient } from "#/libs/apiClient";

interface PageProps extends Pick<AppShellProps, "actions" | "children"> {
  /** What the sidebar calls this screen. */
  title: string;
}

/** One Analytics screen inside the shell every Operon console shares. */
export const Page = ({ title, actions, children }: PageProps) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { workspace, levels, isLoading } = useScopeLevels();
  const pins = useQuickLinks(operonApiClient, "/platform/api", workspace.value);
  const nav = consoleNav({
    current: "analytics",
    urls: CONSOLE_URLS,
    pathname,
    link: ({ href, ...props }) => (
      <Link to={href} activeOptions={{ exact: true }} {...props} />
    ),
    pins,
  });

  return (
    <AppShell
      {...nav}
      workspace={workspace}
      scope={levels}
      isScopeLoading={isLoading}
      crumbs={[{ label: title }]}
      actions={actions}
      user={
        user
          ? { name: user.name || user.email || "Signed in", email: user.email }
          : undefined
      }
      onSignOut={async () => {
        await logout();
        window.location.href = HOMEPAGE_URL;
      }}
    >
      {children}
    </AppShell>
  );
};
