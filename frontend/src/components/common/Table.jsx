import EmptyState from "./EmptyState";
import { Table2, Loader2 } from "lucide-react";

function Table({ columns, data, emptyTitle, emptyDescription, loading = false }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-500">
        <Loader2 className="mr-2 animate-spin" size={20} />
        Cargando datos...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Table2}
        title={emptyTitle || "No hay registros disponibles"}
        description={
          emptyDescription ||
          "Todavía no existen datos para mostrar en esta tabla."
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left font-semibold text-slate-600"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((row, index) => (
              <tr key={row.id || index} className="border-t border-slate-100">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-slate-700">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;