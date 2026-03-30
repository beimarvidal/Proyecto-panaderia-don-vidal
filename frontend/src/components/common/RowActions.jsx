import { Pencil, Trash2 } from "lucide-react";

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onEdit}
        className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
        title="Editar"
      >
        <Pencil size={16} />
      </button>

      <button
        onClick={onDelete}
        className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
        title="Eliminar"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default RowActions;