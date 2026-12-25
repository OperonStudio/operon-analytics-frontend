import { cx } from "@morph-css/kit";
import { Button, Input } from "@operonstudio/ui";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

/** Everything the SDK found on the page, and whether it is counted yet. */
export const ElementTree = ({ editor }: { editor: VisualEditor }) => (
  <section {...classes.panelStyle} aria-label="Elements on the page">
    <div {...classes.panelHeaderStyle}>
      <h2 {...classes.panelTitleStyle}>On this page</h2>
      <span>{editor.boundCount} counted</span>
    </div>
    <Input
      type="search"
      aria-label="Filter elements"
      placeholder="Filter"
      value={editor.search}
      onChange={(event) => editor.setSearch(event.target.value)}
      fullWidth
    />
    <div {...classes.treeStyle}>
      {editor.visibleElements.map((element) => {
        const isSelected = element.operonId === editor.selectedId;
        const binding = editor.bindings[element.operonId];
        return (
          <Button
            key={element.operonId}
            variant="ghost"
            size="sm"
            fullWidth
            onClick={() => editor.select(element.operonId)}
            aria-pressed={isSelected}
            className={cx(
              classes.treeItemStyle.className,
              isSelected && classes.treeSelectedStyle.className,
            )}
          >
            <span
              className={cx(
                classes.treeDotStyle.className,
                binding && classes.treeCountedStyle.className,
              )}
              title={binding ? `Counted as ${binding.eventName}` : undefined}
            />
            <span {...classes.treeIdStyle}>{element.operonId}</span>
            {/* One id can sit on several nodes. Counting it covers them all. */}
            {(element.count ?? 1) > 1 && (
              <span
                {...classes.treeCountStyle}
                title={`${element.count} elements on this page share this id`}
              >
                ×{element.count}
              </span>
            )}
          </Button>
        );
      })}
      {editor.visibleElements.length === 0 && (
        <p {...classes.quietStyle}>
          {editor.elements.length > 0
            ? "Nothing matches that filter."
            : "Elements with a data-operon-id show up here once the page is open."}
        </p>
      )}
    </div>
  </section>
);
