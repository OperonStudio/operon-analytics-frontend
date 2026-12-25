import {
  Button,
  Chip,
  ErrorState,
  Field,
  Input,
  LoadingScreen,
  OperonLockup,
} from "@operonstudio/ui";
import { type FormEvent, type ReactNode, useState } from "react";
import { useScope, useScopeCreators } from "#/common/scope";
import * as classes from "./style";

const STEPS = {
  workspace: {
    title: "Name your workspace",
    body: "Everything in Operon lives in a workspace: projects, content, events and the people who can see them.",
    label: "Workspace name",
    initial: "Personal",
    suggestions: ["Personal", "My team", "Playground"],
    submit: "Create workspace",
  },
  environment: {
    title: "Add an environment",
    body: "Each place your app runs keeps its own events and its own API key. Development is a good first one.",
    label: "Environment name",
    initial: "Development",
    suggestions: ["Development", "Staging", "Production"],
    submit: "Create environment",
  },
  project: {
    title: "Name your project",
    body: "The site or app you are measuring. It spans every environment.",
    label: "Project name",
    initial: "",
    suggestions: ["Web app", "Marketing site", "Docs"],
    submit: "Create project",
  },
} as const;

/**
 * Holds the console back until there is a workspace with an environment and a
 * project in it, because a tracker needs all three to have somewhere to go.
 */
export const OnboardingGate = ({ children }: { children: ReactNode }) => {
  const { scope, workspaces, projects, environments } = useScope();
  const create = useScopeCreators();
  const lists = [workspaces, projects, environments];

  if (lists.some((list) => list.isError)) {
    return (
      <ErrorState
        onRetry={() => {
          for (const list of lists) if (list.isError) list.refetch();
        }}
      />
    );
  }
  if (workspaces.data?.length === 0) {
    return (
      <NameStep
        key="workspace"
        step="workspace"
        isSubmitting={create.workspace.isPending}
        onSubmit={(name) => create.workspace.mutate(name)}
      />
    );
  }
  if (lists.some((list) => list.isPending)) {
    return <LoadingScreen label="Opening Analytics" />;
  }
  if (!scope.environmentId) {
    return (
      <NameStep
        key="environment"
        step="environment"
        isSubmitting={create.environment.isPending}
        onSubmit={(name) => create.environment.mutate(name)}
      />
    );
  }
  if (!scope.projectId) {
    return (
      <NameStep
        key="project"
        step="project"
        isSubmitting={create.project.isPending}
        onSubmit={(name) => create.project.mutate({ name })}
      />
    );
  }
  return <>{children}</>;
};

function NameStep({
  step,
  isSubmitting,
  onSubmit,
}: {
  step: keyof typeof STEPS;
  isSubmitting: boolean;
  onSubmit: (name: string) => void;
}) {
  const copy = STEPS[step];
  const [name, setName] = useState<string>(copy.initial);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim()) onSubmit(name.trim());
  };

  return (
    <main {...classes.screenStyle}>
      <form onSubmit={submit} {...classes.formStyle}>
        <OperonLockup height={22} />
        <h1 {...classes.titleStyle}>{copy.title}</h1>
        <p {...classes.bodyStyle}>{copy.body}</p>
        <Field label={copy.label} htmlFor="onboarding-name" required>
          <Input
            id="onboarding-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            autoFocus
          />
        </Field>
        <div {...classes.suggestionsStyle}>
          {copy.suggestions.map((suggestion) => (
            <Chip
              key={suggestion}
              size="sm"
              variant="outline"
              label={suggestion}
              onClick={() => setName(suggestion)}
            />
          ))}
        </div>
        <Button type="submit" disabled={!name.trim()} loading={isSubmitting}>
          {copy.submit}
        </Button>
      </form>
    </main>
  );
}
