import { useEffect, useMemo, useState } from "react";
import {
  Mail,
  ShieldCheck,
  CircleCheck,
  CircleX,
  Users,
  UserCheck,
  UserX,
  Shield,
  Plus,
  UserCog,
  Phone,
  MapPin,
  CalendarDays,
  RotateCcw,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import StatCard from "../../components/common/StatCard";
import SearchInput from "../../components/common/SearchInput";
import TableContainer from "../../components/common/TableContainer";
import FormError from "../../components/common/FormError";
import Badge from "../../components/common/Badge";
import RowActions from "../../components/common/RowActions";
import { useToast } from "../../context/ToastContext";

import {
  getActiveUsers,
  getInactiveUsers,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  restoreUser,
  getAllRoles,
} from "../../services/userService";

const emptyForm = {
  nombre: "",
  apellido: "",
  username: "",
  email: "",
  password: "",
  telefono: "",
  direccion: "",
  fechaNacimiento: "",
  role: "Empleado",
  status: "Activo",
};

function StatusBadge({ value }) {
  const active = value === "Activo";

  return (
    <Badge
      variant={active ? "success" : "danger"}
      icon={active ? CircleCheck : CircleX}
    >
      {value}
    </Badge>
  );
}

function RoleBadge({ value }) {
  const normalized = String(value || "").trim();

  const variantMap = {
    Administrador: "info",
    Supervisor: "warning",
    Empleado: "neutral",
    Vendedor: "success",
    Producción: "violet",
    Almacén: "danger",
    Gerente: "warning",
  };

  return (
    <Badge variant={variantMap[normalized] || "neutral"} icon={ShieldCheck}>
      {normalized}
    </Badge>
  );
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
      />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return "-";

  try {
    return new Date(`${dateString}T00:00:00`).toLocaleDateString("es-BO");
  } catch {
    return dateString;
  }
}

function UsersPage() {
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState(["Administrador", "Supervisor", "Empleado"]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("active");

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const rolesData = await getAllRoles().catch(() => []);
        if (rolesData.length > 0) {
          setRoles(rolesData);
        }
      } catch (error) {
        console.error(error);
      }
    };

    loadRoles();
  }, []);

  useEffect(() => {
    loadUsersByMode(viewMode);
  }, [viewMode]);

  const loadUsersByMode = async (mode) => {
    try {
      setLoading(true);

      let usersData = [];

      if (mode === "inactive") {
        usersData = await getInactiveUsers();
      } else if (mode === "all") {
        usersData = await getAllUsers();
      } else {
        usersData = await getActiveUsers();
      }

      setUsers(usersData);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar usuarios",
        message: "No se pudo obtener la información del backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return users;

    return users.filter((user) => {
      const fullName = `${user.nombre || ""} ${user.apellido || ""}`.toLowerCase();
      const rolesText = Array.isArray(user.roles)
        ? user.roles.join(", ").toLowerCase()
        : "";

      return (
        fullName.includes(term) ||
        (user.username || "").toLowerCase().includes(term) ||
        (user.email || "").toLowerCase().includes(term) ||
        (user.telefono || "").toLowerCase().includes(term) ||
        (user.direccion || "").toLowerCase().includes(term) ||
        rolesText.includes(term) ||
        (user.status || "").toLowerCase().includes(term)
      );
    });
  }, [users, search]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "Activo").length;
    const inactive = users.filter((u) => u.status === "Inactivo").length;
    const admins = users.filter(
      (u) =>
        u.role === "Administrador" ||
        (Array.isArray(u.roles) && u.roles.includes("Administrador"))
    ).length;

    return { total, active, inactive, admins };
  }, [users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      nombre: user.nombre || "",
      apellido: user.apellido || "",
      username: user.username || "",
      email: user.email || "",
      password: "",
      telefono: user.telefono || "",
      direccion: user.direccion || "",
      fechaNacimiento: user.fechaNacimiento || "",
      role: user.role || "Empleado",
      status: user.status || "Activo",
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (!form.apellido.trim()) newErrors.apellido = "El apellido es obligatorio";
    if (!form.username.trim()) newErrors.username = "El usuario es obligatorio";

    if (!form.email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Correo no válido";
    }

    if (!editingUser && !form.password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
    }

    if (form.password && form.password.trim() !== "" && form.password.trim().length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (form.telefono && !/^[0-9+\-\s]{7,15}$/.test(form.telefono)) {
      newErrors.telefono = "Teléfono no válido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      if (editingUser) {
        await updateUser(editingUser.id, form);

        showToast({
          type: "success",
          title: "Usuario actualizado",
          message: "Los cambios se guardaron correctamente.",
        });
      } else {
        await createUser(form);

        showToast({
          type: "success",
          title: "Usuario registrado",
          message: "El usuario fue creado correctamente.",
        });
      }

      await loadUsersByMode(viewMode);
      closeFormModal();
    } catch (error) {
      console.error(error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Verifica los datos y la conexión con el backend.";

      showToast({
        type: "danger",
        title: editingUser ? "Error al actualizar" : "Error al registrar",
        message: backendMessage,
      });
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;

    try {
      await deleteUser(userToDelete.id);
      await loadUsersByMode(viewMode);

      showToast({
        type: "warning",
        title: "Usuario dado de baja",
        message: "El usuario fue desactivado correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al dar de baja",
        message: "No se pudo dar de baja al usuario.",
      });
    } finally {
      setUserToDelete(null);
    }
  };

  const handleRestore = async (user) => {
    try {
      await restoreUser(user.id);
      await loadUsersByMode(viewMode);

      showToast({
        type: "success",
        title: "Usuario reactivado",
        message: "El usuario fue restaurado correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al reactivar",
        message: "No se pudo reactivar al usuario.",
      });
    }
  };

  const columns = [
    {
      key: "fullName",
      label: "Nombre completo",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">
            {`${row.nombre || ""} ${row.apellido || ""}`.trim()}
          </p>
          <p className="text-xs text-slate-500">@{row.username}</p>
        </div>
      ),
    },
    {
      key: "email",
      label: "Correo",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <Mail size={15} className="text-slate-400" />
          <span>{row.email}</span>
        </div>
      ),
    },
    {
      key: "telefono",
      label: "Teléfono",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <Phone size={15} className="text-slate-400" />
          <span>{row.telefono || "-"}</span>
        </div>
      ),
    },
    {
      key: "direccion",
      label: "Dirección",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <MapPin size={15} className="text-slate-400" />
          <span className="max-w-[220px] truncate">{row.direccion || "-"}</span>
        </div>
      ),
    },
    {
      key: "fechaNacimiento",
      label: "Nacimiento",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{formatDate(row.fechaNacimiento)}</span>
        </div>
      ),
    },
    {
      key: "role",
      label: "Rol",
      render: (row) => <RoleBadge value={row.role} />,
    },
    {
      key: "status",
      label: "Estado",
      render: (row) => <StatusBadge value={row.status} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.status === "Inactivo" ? (
            <button
              onClick={() => handleRestore(row)}
              className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
              title="Reactivar"
            >
              <RotateCcw size={16} />
            </button>
          ) : (
            <RowActions
              onEdit={() => openEditModal(row)}
              onDelete={() => setUserToDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Usuarios"
        subtitle="Gestión de usuarios del sistema"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nuevo usuario
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total usuarios"
          value={stats.total}
          subtitle="Usuarios en la vista actual"
          icon={Users}
        />
        <StatCard
          title="Activos"
          value={stats.active}
          subtitle="Con acceso habilitado"
          icon={UserCheck}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivos"
          value={stats.inactive}
          subtitle="Sin acceso actual"
          icon={UserX}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Administradores"
          value={stats.admins}
          subtitle="Usuarios con control total"
          icon={Shield}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={viewMode === "active" ? "primary" : "outline"}
          onClick={() => setViewMode("active")}
        >
          Activos
        </Button>

        <Button
          variant={viewMode === "inactive" ? "primary" : "outline"}
          onClick={() => setViewMode("inactive")}
        >
          Inactivos
        </Button>

        <Button
          variant={viewMode === "all" ? "primary" : "outline"}
          onClick={() => setViewMode("all")}
        >
          Todos
        </Button>
      </div>

      <TableContainer
        title="Lista de usuarios"
        subtitle="Administra accesos, roles y estados del personal"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo, teléfono, rol..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredUsers}
          loading={loading}
          emptyTitle="No hay usuarios registrados"
          emptyDescription="Cuando registres usuarios, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingUser ? "Editar usuario" : "Nuevo usuario"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Nombre"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej. Juan"
                required
              />
              <FormError error={errors.nombre} />
            </div>

            <div>
              <InputField
                label="Apellido"
                name="apellido"
                value={form.apellido}
                onChange={handleChange}
                placeholder="Ej. Pérez"
                required
              />
              <FormError error={errors.apellido} />
            </div>

            <div>
              <InputField
                label="Nombre de usuario"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Ej. juan.perez"
                required
              />
              <FormError error={errors.username} />
            </div>

            <div>
              <InputField
                label="Correo electrónico"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Ej. usuario@gmail.com"
                required
              />
              <FormError error={errors.email} />
            </div>

            <div>
              <InputField
                label={editingUser ? "Nueva contraseña (opcional)" : "Contraseña"}
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="********"
                required={!editingUser}
              />
              <FormError error={errors.password} />
            </div>

            <div>
              <InputField
                label="Teléfono"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                placeholder="Ej. 71234567"
              />
              <FormError error={errors.telefono} />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Dirección"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
                placeholder="Ej. Zona Villa Adela, El Alto"
              />
              <FormError error={errors.direccion} />
            </div>

            <div>
              <InputField
                label="Fecha de nacimiento"
                name="fechaNacimiento"
                type="date"
                value={form.fechaNacimiento}
                onChange={handleChange}
              />
              <FormError error={errors.fechaNacimiento} />
            </div>

            <div>
              <SelectField
                label="Rol"
                name="role"
                value={form.role}
                onChange={handleChange}
                options={roles}
              />
              <FormError error={errors.role} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Activo", "Inactivo"]}
              />
              <FormError error={errors.status} />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <UserCog size={18} />
              Información del usuario
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar usuarios del sistema, asignar roles y
              controlar si tienen acceso activo o inactivo dentro de la
              plataforma.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingUser ? "Guardar cambios" : "Registrar usuario"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja usuario"
        message={
          userToDelete
            ? `¿Seguro que deseas dar de baja a ${userToDelete.nombre} ${userToDelete.apellido}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default UsersPage;