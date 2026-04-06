import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Users,
  UserCheck,
  UserX,
  BadgeCheck,
  Phone,
  Mail,
  MapPin,
  NotebookPen,
  RotateCcw,
  CalendarDays,
  IdCard,
  UserRound,
  ShoppingBag,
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
  getClientes,
  createCliente,
  updateCliente,
  deleteCliente,
  restoreCliente,
} from "../../services/clientService";

const emptyForm = {
  nombre: "",
  apellido: "",
  telefono: "",
  correo: "",
  direccion: "",
  tipoDocumento: "CI",
  numeroDocumento: "",
  zona: "",
  referenciaDireccion: "",
  tipo: "frecuente",
  observaciones: "",
  activo: true,
};

function InputField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  type = "text",
  required = false,
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <select
        name={name}
        value={String(value)}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextareaField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  rows = 3,
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-none rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
    </div>
  );
}

function StatusBadge({ activo }) {
  return (
    <Badge variant={activo ? "success" : "danger"}>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

function TipoBadge({ tipo }) {
  const map = {
    frecuente: { label: "Frecuente", variant: "info" },
    minorista: { label: "Minorista", variant: "warning" },
    mayorista: { label: "Mayorista", variant: "violet" },
  };

  const current = map[tipo] || { label: tipo || "Sin tipo", variant: "neutral" };

  return <Badge variant={current.variant}>{current.label}</Badge>;
}

function DocumentoBadge({ tipoDocumento, numeroDocumento }) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
        <IdCard size={14} className="text-slate-500 dark:text-slate-300" />
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {tipoDocumento || "Documento"}
        </span>
        <span className="font-medium text-slate-800 dark:text-slate-100">
          {numeroDocumento || "Sin documento"}
        </span>
      </div>
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return "Sin fecha";

  try {
    return new Date(dateString).toLocaleDateString("es-BO");
  } catch {
    return dateString;
  }
}

function ClientsPage() {
  const { showToast } = useToast();

  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState("");
  const [viewMode, setViewMode] = useState("active");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  const [clientToDelete, setClientToDelete] = useState(null);
  const [clientToRestore, setClientToRestore] = useState(null);

  const [deleteReason, setDeleteReason] = useState("");

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const loadClientes = async () => {
    try {
      setLoading(true);
      setServerError("");

      const data = await getClientes();
      setClients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setServerError("No se pudieron cargar los clientes.");

      showToast({
        type: "danger",
        title: "Error al cargar clientes",
        message: "No se pudo obtener la información desde el backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClientes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "activo" ? value === "true" : value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }

    if (!form.apellido.trim()) {
      newErrors.apellido = "El apellido es obligatorio";
    }

    if (!form.numeroDocumento.trim()) {
      newErrors.numeroDocumento = "El número de documento es obligatorio";
    }

    if (form.correo.trim() && !/\S+@\S+\.\S+/.test(form.correo)) {
      newErrors.correo = "Correo no válido";
    }

    if (form.telefono.trim() && !/^[0-9+\-\s]{7,15}$/.test(form.telefono)) {
      newErrors.telefono = "Teléfono no válido";
    }

    if (
      form.tipoDocumento === "CI" &&
      form.numeroDocumento.trim() &&
      form.numeroDocumento.trim().length < 5
    ) {
      newErrors.numeroDocumento = "El CI parece demasiado corto";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const openCreateModal = () => {
    setEditingClient(null);
    setForm(emptyForm);
    setErrors({});
    setServerError("");
    setIsFormOpen(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setForm({
      nombre: client.nombre || "",
      apellido: client.apellido || "",
      telefono: client.telefono || "",
      correo: client.correo || "",
      direccion: client.direccion || "",
      tipoDocumento: client.tipoDocumento || "CI",
      numeroDocumento: client.numeroDocumento || "",
      zona: client.zona || "",
      referenciaDireccion: client.referenciaDireccion || "",
      tipo: client.tipo || "frecuente",
      observaciones: client.observaciones || "",
      activo: client.activo ?? true,
    });
    setErrors({});
    setServerError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingClient(null);
    setForm(emptyForm);
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      telefono: form.telefono.trim() || null,
      correo: form.correo.trim() || null,
      direccion: form.direccion.trim() || null,
      tipoDocumento: form.tipoDocumento,
      numeroDocumento: form.numeroDocumento.trim(),
      zona: form.zona.trim() || null,
      referenciaDireccion: form.referenciaDireccion.trim() || null,
      tipo: form.tipo,
      observaciones: form.observaciones.trim() || null,
      activo: form.activo,
    };

    try {
      setServerError("");

      if (editingClient) {
        await updateCliente(editingClient.id, payload);

        showToast({
          type: "success",
          title: "Cliente actualizado",
          message: "Los cambios se guardaron correctamente.",
        });
      } else {
        await createCliente(payload);

        showToast({
          type: "success",
          title: "Cliente registrado",
          message: "El cliente fue creado correctamente.",
        });
      }

      closeFormModal();
      await loadClientes();
    } catch (error) {
      console.error(error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "Ocurrió un error al guardar el cliente.";

      setServerError(backendMessage);

      showToast({
        type: "danger",
        title: editingClient ? "Error al actualizar" : "Error al registrar",
        message: backendMessage,
      });
    }
  };

  const handleDelete = async () => {
    if (!clientToDelete) return;

    try {
      setServerError("");
      await deleteCliente(clientToDelete.id, deleteReason.trim());
      setClientToDelete(null);
      setDeleteReason("");
      await loadClientes();

      showToast({
        type: "warning",
        title: "Cliente dado de baja",
        message: "El cliente fue desactivado correctamente.",
      });
    } catch (error) {
      console.error(error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "No se pudo dar de baja al cliente.";

      setServerError(backendMessage);

      showToast({
        type: "danger",
        title: "Error al dar de baja",
        message: backendMessage,
      });
    }
  };

  const handleRestore = async () => {
    if (!clientToRestore) return;

    try {
      setServerError("");
      await restoreCliente(clientToRestore.id);
      setClientToRestore(null);
      await loadClientes();

      showToast({
        type: "success",
        title: "Cliente restaurado",
        message: "El cliente fue reactivado correctamente.",
      });
    } catch (error) {
      console.error(error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "No se pudo restaurar el cliente.";

      setServerError(backendMessage);

      showToast({
        type: "danger",
        title: "Error al restaurar",
        message: backendMessage,
      });
    }
  };

  const filteredClients = useMemo(() => {
    let base = [...clients];

    if (viewMode === "active") {
      base = base.filter((client) => client.activo);
    } else if (viewMode === "inactive") {
      base = base.filter((client) => !client.activo);
    }

    const term = search.toLowerCase().trim();
    if (!term) return base;

    return base.filter((client) => {
      const fullName = `${client.nombre || ""} ${client.apellido || ""}`
        .toLowerCase()
        .trim();

      return (
        fullName.includes(term) ||
        (client.telefono || "").toLowerCase().includes(term) ||
        (client.correo || "").toLowerCase().includes(term) ||
        (client.numeroDocumento || "").toLowerCase().includes(term) ||
        (client.tipoDocumento || "").toLowerCase().includes(term) ||
        (client.zona || "").toLowerCase().includes(term) ||
        (client.direccion || "").toLowerCase().includes(term) ||
        (client.referenciaDireccion || "").toLowerCase().includes(term) ||
        (client.tipo || "").toLowerCase().includes(term) ||
        (client.observaciones || "").toLowerCase().includes(term)
      );
    });
  }, [clients, search, viewMode]);

  const stats = useMemo(() => {
    const total = clients.length;
    const activos = clients.filter((c) => c.activo).length;
    const inactivos = clients.filter((c) => !c.activo).length;
    const frecuentes = clients.filter((c) => c.tipo === "frecuente").length;

    return {
      total,
      activos,
      inactivos,
      frecuentes,
    };
  }, [clients]);

  const columns = [
    {
      key: "cliente",
      label: "Cliente",
      render: (row) => (
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-amber-100 p-2 text-amber-700">
            <UserRound size={16} />
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {row.nombre} {row.apellido}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registrado: {formatDate(row.fechaRegistro)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "documento",
      label: "Documento",
      render: (row) => (
        <DocumentoBadge
          tipoDocumento={row.tipoDocumento}
          numeroDocumento={row.numeroDocumento}
        />
      ),
    },
    {
      key: "contacto",
      label: "Contacto",
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Phone size={14} className="text-slate-400" />
            <span>{row.telefono || "Sin teléfono"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Mail size={14} className="text-slate-400" />
            <span>{row.correo || "Sin correo"}</span>
          </div>
        </div>
      ),
    },
    {
      key: "ubicacion",
      label: "Ubicación",
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <MapPin size={14} className="text-slate-400" />
            <span>{row.zona || "Sin zona"}</span>
          </div>
          <p className="max-w-[240px] truncate text-xs text-slate-500 dark:text-slate-400">
            {row.direccion || "Sin dirección"}
          </p>
        </div>
      ),
    },
    {
      key: "tipo",
      label: "Tipo",
      render: (row) => <TipoBadge tipo={row.tipo} />,
    },
    {
      key: "estado",
      label: "Estado",
      render: (row) => <StatusBadge activo={row.activo} />,
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.activo ? (
            <RowActions
              onEdit={() => openEditModal(row)}
              onDelete={() => setClientToDelete(row)}
            />
          ) : (
            <button
              onClick={() => setClientToRestore(row)}
              className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
              title="Restaurar"
            >
              <RotateCcw size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Clientes"
        subtitle="Gestión de clientes registrados en la panadería"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nuevo cliente
          </Button>
        }
      />

      {serverError && <FormError error={serverError} />}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total clientes"
          value={stats.total}
          subtitle="Clientes registrados"
          icon={Users}
        />
        <StatCard
          title="Activos"
          value={stats.activos}
          subtitle="Clientes vigentes"
          icon={UserCheck}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivos"
          value={stats.inactivos}
          subtitle="Clientes dados de baja"
          icon={UserX}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Frecuentes"
          value={stats.frecuentes}
          subtitle="Clientes habituales"
          icon={BadgeCheck}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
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
        title="Lista de clientes"
        subtitle="Administra clientes, estado, contacto y clasificación"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, documento, teléfono, correo, zona..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredClients}
          loading={loading}
          emptyTitle="No hay clientes registrados"
          emptyDescription="Cuando registres clientes, aparecerán aquí."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingClient ? "Editar cliente" : "Nuevo cliente"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Nombre"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej. Ana"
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
                placeholder="Ej. Quispe"
                required
              />
              <FormError error={errors.apellido} />
            </div>

            <div>
              <SelectField
                label="Tipo de documento"
                name="tipoDocumento"
                value={form.tipoDocumento}
                onChange={handleChange}
                options={[
                  { value: "CI", label: "CI" },
                  { value: "NIT", label: "NIT" },
                ]}
              />
            </div>

            <div>
              <InputField
                label="Número de documento"
                name="numeroDocumento"
                value={form.numeroDocumento}
                onChange={handleChange}
                placeholder="Ej. 1234567 LP"
                required
              />
              <FormError error={errors.numeroDocumento} />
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

            <div>
              <InputField
                label="Correo electrónico"
                name="correo"
                type="email"
                value={form.correo}
                onChange={handleChange}
                placeholder="Ej. cliente@gmail.com"
              />
              <FormError error={errors.correo} />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Dirección"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
                placeholder="Ej. Zona 16 de Julio, El Alto"
              />
            </div>

            <div>
              <InputField
                label="Zona"
                name="zona"
                value={form.zona}
                onChange={handleChange}
                placeholder="Ej. Villa Dolores"
              />
            </div>

            <div>
              <InputField
                label="Referencia de dirección"
                name="referenciaDireccion"
                value={form.referenciaDireccion}
                onChange={handleChange}
                placeholder="Ej. Frente al mercado"
              />
            </div>

            <div>
              <SelectField
                label="Tipo de cliente"
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                options={[
                  { value: "frecuente", label: "Frecuente" },
                  { value: "minorista", label: "Minorista" },
                  { value: "mayorista", label: "Mayorista" },
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="activo"
                value={form.activo}
                onChange={handleChange}
                options={[
                  { value: true, label: "Activo" },
                  { value: false, label: "Inactivo" },
                ]}
              />
            </div>

            <div className="md:col-span-2">
              <TextareaField
                label="Observaciones"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                placeholder="Ej. Cliente frecuente, compra por pedidos, prefiere pan especial..."
                rows={4}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F] dark:text-[#E8C76A]">
              <ShoppingBag size={18} />
              Información del cliente
            </div>
            <p className="mt-2 leading-6">
              Registra clientes para mejorar el control de ventas, el historial
              de compras y la atención personalizada en la panadería.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingClient ? "Guardar cambios" : "Registrar cliente"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!clientToDelete}
        onClose={() => {
          setClientToDelete(null);
          setDeleteReason("");
        }}
        title="Dar de baja cliente"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {clientToDelete
              ? `¿Seguro que deseas dar de baja a ${clientToDelete.nombre} ${clientToDelete.apellido}?`
              : ""}
          </p>

          <TextareaField
            label="Motivo de baja"
            name="deleteReason"
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
            placeholder="Ej. Cliente inactivo, registro duplicado, solicitud del encargado..."
            rows={3}
          />

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setClientToDelete(null);
                setDeleteReason("");
              }}
            >
              Cancelar
            </Button>
            <Button type="button" onClick={handleDelete}>
              Confirmar baja
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!clientToRestore}
        onClose={() => setClientToRestore(null)}
        onConfirm={handleRestore}
        title="Restaurar cliente"
        message={
          clientToRestore
            ? `¿Seguro que deseas restaurar a ${clientToRestore.nombre} ${clientToRestore.apellido}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default ClientsPage;