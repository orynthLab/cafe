import type { ReactNode } from "react";
import { PropsTable, type PropRow } from "./props-table";

export interface ComponentDemoProps {
  name: string;
  description?: string;
  props?: PropRow[];
  children: ReactNode;
}

export function ComponentDemo({
  name,
  description,
  props,
  children,
}: ComponentDemoProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-muted-foreground font-mono text-sm font-semibold tracking-wide uppercase">
          {name}
        </h3>
        {description && (
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        )}
      </div>
      <div className="border-border bg-card flex flex-wrap items-center gap-4 rounded-lg border p-6">
        {children}
      </div>
      {props && props.length > 0 && <PropsTable rows={props} />}
    </div>
  );
}
