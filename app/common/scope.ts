import { useAuth } from "@operonstudio/auth";
import {
  errorText,
  readScope,
  type ScopeLevel,
  subscribeToScope,
  toast,
  writeScope,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Scope } from "#/common/api/endpoints";
import {
  createEnvironmentMutation,
  createProjectMutation,
  createWorkspaceMutation,
  environmentsQuery,
  membersQuery,
  platformKeys,
  projectsQuery,
  workspacesQuery,
} from "#/common/api/platform";

const EMPTY_SCOPE: Scope = {
  workspaceId: "",
  projectId: "",
  environmentId: "",
};

// useSyncExternalStore compares by reference, so an unchanged scope has to
// come back as the same object.
let snapshot = EMPTY_SCOPE;

function getSnapshot(): Scope {
  const next = {
    workspaceId: readScope("workspace"),
    projectId: readScope("project"),
    environmentId: readScope("environment"),
  };
  if (
    next.workspaceId !== snapshot.workspaceId ||
    next.projectId !== snapshot.projectId ||
    next.environmentId !== snapshot.environmentId
  ) {
    snapshot = next;
  }
  return snapshot;
}

/**
 * The workspace, project and environment every scoped query is keyed by.
 *
 * A stored id is only honoured if it still exists. When it does not, the first
 * of what does exist is selected and written back, so the switcher and the
 * queries always agree.
 */
export function useScope() {
  const stored = useSyncExternalStore(
    subscribeToScope,
    getSnapshot,
    () => EMPTY_SCOPE,
  );

  const workspaces = useQuery(workspacesQuery());
  const workspace =
    workspaces.data?.find((w) => w.id === stored.workspaceId) ??
    workspaces.data?.[0];
  const workspaceId = workspace?.id ?? "";

  const projects = useQuery(projectsQuery(workspaceId));
  const project =
    projects.data?.find((p) => p.id === stored.projectId) ?? projects.data?.[0];
  const projectId = project?.id ?? "";

  const environments = useQuery(environmentsQuery(workspaceId));
  const environment =
    environments.data?.find((e) => e.id === stored.environmentId) ??
    environments.data?.[0];
  const environmentId = environment?.id ?? "";

  const scope: Scope = useMemo(
    () => ({ workspaceId, projectId, environmentId }),
    [workspaceId, projectId, environmentId],
  );

  useEffect(() => {
    if (workspaceId && workspaceId !== stored.workspaceId) {
      writeScope("workspace", workspaceId);
    }
    if (projectId && projectId !== stored.projectId) {
      writeScope("project", projectId);
    }
    if (environmentId && environmentId !== stored.environmentId) {
      writeScope("environment", environmentId);
    }
  }, [workspaceId, projectId, environmentId, stored]);

  return {
    scope,
    workspaces,
    projects,
    environments,
    project,
    environment,
  };
}

const RANK = { viewer: 1, editor: 2, owner: 3 } as const;
type Role = keyof typeof RANK;

/**
 * Whether the signed-in person may do something in this workspace.
 *
 * The backend decides. This only keeps a console from offering a button that
 * would be refused, so when the roster cannot be read it hides nothing.
 */
export function useCan() {
  const { scope } = useScope();
  const { user } = useAuth();
  const { data: members, isError } = useQuery(membersQuery(scope.workspaceId));
  const role = members?.find((member) => member.userId === user?.id)?.role;
  return (needed: Role) =>
    isError || (role !== undefined && RANK[role] >= RANK[needed]);
}

/** Creates a workspace, project or environment and moves to it. */
export function useScopeCreators() {
  const { scope } = useScope();
  const queryClient = useQueryClient();
  const { workspaceId } = scope;

  const created =
    (
      key: "workspace" | "project" | "environment",
      queryKey: readonly string[],
    ) =>
    async (record: { id: string; name: string }) => {
      await queryClient.invalidateQueries({ queryKey });
      writeScope(key, record.id);
      toast.success(`"${record.name}" created`);
    };
  const onError = (err: Error) =>
    toast.error(errorText(err, "That was not created. Try again."));

  const workspace = useMutation({
    ...createWorkspaceMutation,
    onSuccess: created("workspace", platformKeys.workspaces()),
    onError,
  });
  const project = useMutation({
    ...createProjectMutation(workspaceId),
    onSuccess: created("project", platformKeys.projects(workspaceId)),
    onError,
  });
  const environment = useMutation({
    ...createEnvironmentMutation(workspaceId),
    onSuccess: created("environment", platformKeys.environments(workspaceId)),
    onError,
  });
  return { workspace, project, environment };
}

/** The switchers of the shell: workspace, then project and environment. */
export function useScopeLevels() {
  const { scope, workspaces, projects, environments } = useScope();
  const create = useScopeCreators();
  const can = useCan();

  const workspace: ScopeLevel = {
    label: "Workspace",
    value: scope.workspaceId,
    options: workspaces.data ?? [],
    onChange: (id) => writeScope("workspace", id),
    onCreate: (name) => create.workspace.mutate(name),
    isCreating: create.workspace.isPending,
  };
  const levels: ScopeLevel[] = [
    {
      label: "Project",
      value: scope.projectId,
      options: projects.data ?? [],
      onChange: (id) => writeScope("project", id),
      onCreate: can("editor")
        ? (name) => create.project.mutate({ name })
        : undefined,
      isCreating: create.project.isPending,
    },
    {
      label: "Environment",
      value: scope.environmentId,
      options: environments.data ?? [],
      onChange: (id) => writeScope("environment", id),
      onCreate: can("editor")
        ? (name) => create.environment.mutate(name)
        : undefined,
      isCreating: create.environment.isPending,
    },
  ];
  return { workspace, levels, isLoading: workspaces.isPending };
}
