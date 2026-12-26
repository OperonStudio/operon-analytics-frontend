import { toast } from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  apiKeysQuery,
  type MintedKey,
  platformKeys,
  regenerateKeyMutation,
} from "#/common/api/platform";
import { eventsQuery } from "#/common/api/queries";
import { useScope } from "#/common/scope";

/** The key of the environment being looked at, and whether events arrive. */
export function useSetup() {
  const queryClient = useQueryClient();
  const { scope, project, environment, environments } = useScope();

  // A key can be read once, in the response that created it. It is kept here,
  // by environment, and nowhere else.
  const [minted, setMinted] = useState<Record<string, string>>({});

  const keys = useQuery(apiKeysQuery(scope.workspaceId, scope.environmentId));
  const events = useQuery({
    ...eventsQuery(scope),
    refetchInterval: 5_000,
  });
  const currentKey = keys.data
    ?.find((group) => group.id === scope.projectId)
    ?.keys.find((key) => !key.kind && key.environment === scope.environmentId);

  const create = useMutation({
    ...regenerateKeyMutation(scope.workspaceId),
    onSuccess: (key: MintedKey) => {
      setMinted((all) => ({ ...all, [key.environment]: key.plaintextValue }));
      queryClient.invalidateQueries({
        queryKey: platformKeys.apiKeys(scope.workspaceId, key.environment),
      });
      toast.success("Key created. Copy it now, it is shown once.");
    },
    onError: () => toast.error("The key was not created. Try again."),
  });

  return {
    project,
    environment,
    environments: environments.data ?? [],
    keys,
    currentKey,
    minted,
    events,
    lastEvent: events.data?.[0],
    isCreatingKey: create.isPending,
    createKey: (environmentId: string) =>
      create.mutate({
        projectId: scope.projectId,
        environmentId,
        name: "Install page",
      }),
  };
}
