export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface PropsTableColumns {
  name?: string;
  type?: string;
  default?: string;
  description?: string;
}

export interface PropsTableProps {
  rows: PropRow[];
  columns?: PropsTableColumns;
}

export function PropsTable({ rows, columns }: PropsTableProps) {
  return (
    <div className="border-border overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-muted-foreground font-mono text-xs tracking-wide uppercase">
          <tr>
            <th className="px-4 py-2">{columns?.name ?? "Name"}</th>
            <th className="px-4 py-2">{columns?.type ?? "Type"}</th>
            <th className="px-4 py-2">{columns?.default ?? "Default"}</th>
            <th className="px-4 py-2">
              {columns?.description ?? "Description"}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-border border-t">
              <td className="px-4 py-2 font-mono text-xs">{row.name}</td>
              <td className="text-muted-foreground px-4 py-2 font-mono text-xs">
                {row.type}
              </td>
              <td className="text-muted-foreground px-4 py-2 font-mono text-xs">
                {row.default ?? "—"}
              </td>
              <td className="text-muted-foreground px-4 py-2">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
