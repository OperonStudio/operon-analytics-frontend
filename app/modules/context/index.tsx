import {
  Button,
  ConfirmModal,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingRows,
  Modal,
  PageBody,
  Select,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  contextVariablesQuery,
  deleteContextVariableMutation,
  saveContextVariableMutation,
} from "#/common/api/queries";
import { queryKeys } from "#/common/api/query-keys";
import type { ContextVariable } from "#/common/api/types";
import { useCan, useScope } from "#/common/scope";
import { Page } from "#/components/page";
import * as classes from "./style";

const TYPES = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "True or false" },
];

// The name goes inside {{ }}, so it can only hold what a reference can express.
const NAME = /^[A-Za-z_][\w.]*$/;

/**
 * Values a developer registers once with `operon.setContext`, which anyone can
 * then send with any event by writing `{{ name }}` in its properties.
 */
export const ContextModule = () => {
  const queryClient = useQueryClient();
  const { workspaceId } = useScope().scope;
  const canEdit = useCan()("editor");
  const variables = useQuery(contextVariablesQuery(workspaceId));
  const [editing, setEditing] = useState<ContextVariable | "new" | null>(null);
  const [deleting, setDeleting] = useState<ContextVariable | null>(null);

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.contextVariables(workspaceId),
    });
  const save = useMutation({
    ...saveContextVariableMutation(workspaceId),
    onSuccess: () => {
      refresh();
      setEditing(null);
      toast.success("Variable saved");
    },
    onError: () => toast.error("The variable was not saved. Try again."),
  });
  const remove = useMutation({
    ...deleteContextVariableMutation(workspaceId),
    onSuccess: () => {
      refresh();
      toast.success("Variable deleted");
    },
    onError: () => toast.error("The variable was not deleted. Try again."),
  });

  const add = canEdit && (
    <Button size="sm" onClick={() => setEditing("new")}>
      Add variable
    </Button>
  );

  return (
    <Page title="Context" actions={variables.data?.length ? add : null}>
      <PageBody
        intro={
          <>
            Your developer registers a value once with{" "}
            <code>operon.setContext</code>. After that you can send it with any
            event by writing its name in double braces.
          </>
        }
      >
        {variables.isError ? (
          <ErrorState
            title="Variables did not load"
            onRetry={() => variables.refetch()}
          />
        ) : variables.isPending ? (
          <LoadingRows />
        ) : variables.data.length === 0 ? (
          <EmptyState
            title="No context variables yet"
            description="Add the values your app already knows, such as the plan someone is on. They become available to every event."
            action={add}
          />
        ) : (
          <DataTable
            label="Context variables"
            rows={variables.data}
            rowKey={(variable) => variable.id}
            columns={[
              {
                key: "name",
                header: "Write it as",
                cell: (variable) => (
                  <span {...classes.monoStyle}>{`{{ ${variable.name} }}`}</span>
                ),
              },
              {
                key: "type",
                header: "Type",
                cell: (variable) =>
                  TYPES.find((type) => type.value === variable.type)?.label ??
                  variable.type,
              },
              {
                key: "description",
                header: "Description",
                cell: (variable) => variable.description || "None",
              },
              {
                key: "actions",
                header: "",
                align: "right",
                cell: (variable) =>
                  canEdit && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${variable.name}`}
                        onClick={() => setEditing(variable)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${variable.name}`}
                        onClick={() => setDeleting(variable)}
                      >
                        Delete
                      </Button>
                    </>
                  ),
              },
            ]}
          />
        )}
      </PageBody>
      {editing && (
        <VariableForm
          variable={editing === "new" ? null : editing}
          isSaving={save.isPending}
          onClose={() => setEditing(null)}
          onSave={(input) => save.mutate(input)}
        />
      )}
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title={`Delete ${deleting?.name}?`}
        message="Events that use it will send its name in braces instead of a value."
        confirmText="Delete variable"
        isDestructive
      />
    </Page>
  );
};

function VariableForm({
  variable,
  isSaving,
  onClose,
  onSave,
}: {
  variable: ContextVariable | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (input: Omit<ContextVariable, "id"> & { id?: string }) => void;
}) {
  const [name, setName] = useState(variable?.name ?? "");
  const [type, setType] = useState<ContextVariable["type"]>(
    variable?.type ?? "string",
  );
  const [description, setDescription] = useState(variable?.description ?? "");
  const trimmed = name.trim();
  const isValid = NAME.test(trimmed);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    onSave({
      id: variable?.id,
      name: trimmed,
      type,
      description: description.trim() || undefined,
    });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      title={variable ? "Edit variable" : "Add variable"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="variable-form"
            disabled={!isValid}
            loading={isSaving}
          >
            Save
          </Button>
        </>
      }
    >
      <form
        id="variable-form"
        onSubmit={submit}
        style={{ display: "grid", gap: 16 }}
      >
        <Field
          label="Name"
          htmlFor="variable-name"
          required
          hint={
            trimmed && !isValid
              ? "Start with a letter, then use letters, numbers, dots and underscores."
              : "The same name your developer registers."
          }
        >
          <Input
            id="variable-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="plan"
            autoFocus
          />
        </Field>
        <Field label="Type" htmlFor="variable-type">
          <Select
            id="variable-type"
            value={type}
            options={TYPES}
            onChange={(event) =>
              setType(event.target.value as ContextVariable["type"])
            }
          />
        </Field>
        <Field label="Description" htmlFor="variable-description">
          <Input
            id="variable-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}
