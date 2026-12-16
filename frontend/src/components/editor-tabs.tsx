"use client";

import { useState } from "react";
import { Icon } from "./button";

/**
 * Write/Preview tab switcher used by the create and edit post screens.
 * Both panels stay mounted in the DOM tree of the parent; only one is shown.
 */
export function EditorTabs({
  write,
  preview,
}: {
  write: React.ReactNode;
  preview: React.ReactNode;
}) {
  const [tab, setTab] = useState<"write" | "preview">("write");

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-sans text-sm font-semibold transition-colors duration-150 ${
      active
        ? "bg-surface-lowest text-primary shadow-sm"
        : "text-muted hover:text-foreground"
    }`;

  return (
    <div className="flex flex-col gap-5">
      <div
        role="tablist"
        aria-label="Editor views"
        className="inline-flex items-center gap-1 rounded-full bg-surface-container p-1 border border-border w-fit"
      >
        <button
          role="tab"
          id="tab-write"
          aria-selected={tab === "write"}
          aria-controls="panel-write"
          tabIndex={tab === "write" ? 0 : -1}
          onClick={() => setTab("write")}
          className={tabClass(tab === "write")}
        >
          <Icon name="edit" className="text-[16px]" />
          Write
        </button>
        <button
          role="tab"
          id="tab-preview"
          aria-selected={tab === "preview"}
          aria-controls="panel-preview"
          tabIndex={tab === "preview" ? 0 : -1}
          onClick={() => setTab("preview")}
          className={tabClass(tab === "preview")}
        >
          <Icon name="visibility" className="text-[16px]" />
          Preview
        </button>
      </div>

      <div
        role="tabpanel"
        id="panel-write"
        aria-labelledby="tab-write"
        hidden={tab !== "write"}
        className="flex flex-col gap-5"
      >
        {write}
      </div>

      <div
        role="tabpanel"
        id="panel-preview"
        aria-labelledby="tab-preview"
        hidden={tab !== "preview"}
        className="flex flex-col gap-4 py-4"
      >
        {preview}
      </div>
    </div>
  );
}

/** Live preview panel body shared by both editor screens */
export function PreviewPanel({
  title,
  shortDescription,
  content,
}: {
  title: string;
  shortDescription: string;
  content: string;
}) {
  return (
    <>
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.4px] text-primary">
        Live preview
      </span>
      <h2 className="font-serif text-[28px] lg:text-[40px] font-semibold leading-tight lg:leading-[46px] text-foreground text-balance">
        {title.trim() || "Untitled dispatch"}
      </h2>
      {shortDescription.trim() && (
        <p className="font-sans text-lg leading-7 text-muted text-pretty">
          {shortDescription}
        </p>
      )}
      <p className="font-sans text-lg leading-7 text-muted max-w-prose whitespace-pre-line text-pretty">
        {content.trim() ||
          "Start writing in the editor tab to preview your article typography and spacing."}
      </p>
    </>
  );
}