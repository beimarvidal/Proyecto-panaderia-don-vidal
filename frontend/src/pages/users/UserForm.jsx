import { useEffect, useState } from "react";

const initialState = {
  nombre: "",
  apellido: "",
  username: "",
  email: "",
  password: "",
  telefono: "",
  direccion: "",
  fechaNacimiento: "",
  roles: [],
  activo: true,
};

function UserForm({ onSubmit, initialData, onClose, rolesOptions = [] }) {
  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre || "",
        apellido: initialData.apellido || "",
        username: initialData.username || "",
        email: initialData.email || "",
        password: "",
        telefono: initialData.telefono || "",
        direccion: initialData.direccion || "",
        fechaNacimiento: initialData.fechaNacimiento || "",
        roles: initialData.roles || [],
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

  const handleRolesChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, (option) => option.value);
    setForm((prev) => ({
      ...prev,
      roles: selected,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = { ...form };

    if (initialData && !payload.password) {
      delete payload.password;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="nombre"
        placeholder="Nombre"
        value={form.nombre}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="text"
        name="apellido"
        placeholder="Apellido"
        value={form.apellido}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="text"
        name="username"
        placeholder="Usuario"
        value={form.username}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="email"
        name="email"
        placeholder="Correo"
        value={form.email}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
        required
      />

      <input
        type="password"
        name="password"
        placeholder={initialData ? "Nueva contraseña (opcional)" : "Contraseña"}
        value={form.password}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <input
        type="text"
        name="telefono"
        placeholder="Teléfono"
        value={form.telefono}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <input
        type="text"
        name="direccion"
        placeholder="Dirección"
        value={form.direccion}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <input
        type="date"
        name="fechaNacimiento"
        value={form.fechaNacimiento}
        onChange={handleChange}
        className="w-full rounded-lg border px-4 py-3"
      />

      <select
        multiple
        value={form.roles}
        onChange={handleRolesChange}
        className="w-full rounded-lg border px-4 py-3"
      >
        {rolesOptions.map((role, index) => (
          <option key={index} value={role}>
            {role}
          </option>
        ))}
      </select>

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

export default UserForm;