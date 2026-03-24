import { useEffect, useState } from "react";

const initialState = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  categoria: "",
  activo: true,
};

function ProductForm({ onSubmit, initialData, onClose }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre || "",
        descripcion: initialData.descripcion || "",
        precio: initialData.precio || "",
        stock: initialData.stock || "",
        categoria: initialData.categoria || "",
        activo: initialData.activo ?? true,
      });
    } else {
      setForm(initialState);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...form,
      precio: Number(form.precio),
      stock: Number(form.stock),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="nombre"
        placeholder="Nombre del producto"
        value={form.nombre}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="text"
        name="descripcion"
        placeholder="Descripción"
        value={form.descripcion}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <input
        type="number"
        step="0.01"
        name="precio"
        placeholder="Precio"
        value={form.precio}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="number"
        name="stock"
        placeholder="Stock"
        value={form.stock}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="text"
        name="categoria"
        placeholder="Categoría"
        value={form.categoria}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="activo"
          checked={form.activo}
          onChange={handleChange}
        />
        Activo
      </label>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-slate-200 px-4 py-2"
        >
          Cancelar
        </button>

        <button
          type="submit"
          className="rounded-lg bg-amber-500 px-4 py-2 text-white"
        >
          Guardar
        </button>
      </div>
    </form>
  );
}

export default ProductForm;