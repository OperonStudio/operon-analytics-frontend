import { useScope } from "#/common/scope";
import { Page } from "#/components/page";
import { EditorCanvas } from "./components/EditorCanvas";
import { EditorNotice } from "./components/EditorNotice";
import { EditorToolbar } from "./components/EditorToolbar";
import { ElementTree } from "./components/ElementTree";
import { EventInspector } from "./components/EventInspector";
import { useVisualEditor } from "./hooks";
import * as classes from "./style";

/** Load a page, pick something on it, and decide what counting it means. */
export const VisualEditorModule = () => {
  // Another project is another site, so it starts again from its own address.
  const { scope } = useScope();
  return <Editor key={scope.projectId} />;
};

const Editor = () => {
  const editor = useVisualEditor();

  return (
    <Page title="Visual editor">
      <div {...classes.bodyStyle}>
        <ElementTree editor={editor} />
        <div {...classes.stageStyle}>
          <EditorToolbar editor={editor} />
          <EditorNotice editor={editor} />
          <EditorCanvas editor={editor} />
        </div>
        <EventInspector editor={editor} />
      </div>
    </Page>
  );
};
