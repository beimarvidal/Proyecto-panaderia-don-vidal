import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Bell,
  TriangleAlert,
  CircleAlert,
  Info,
  CircleCheck,
  CircleX,
  CalendarDays,
  Package,
  Factory,
  BadgeDollarSign,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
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
import TextAreaField from "../../components/common/TextAreaField";

const initialAlerts = [
  {
    id: 1,
    title: "Stock bajo de levadura",
    type: "Inventario",
    priority: "Alta",
    status: "Activa",
    date: "2026-03-24",
    relatedTo: "Levadura",
    description: "El stock actual está por debajo del mínimo permitido.",
  },
  {
    id: 2,
    title: "Producción pendiente del lote LOT-003",
    type: "Producción",
    priority: "Media",
    status: "Activa",
    date: "2026-03-24",
    relatedTo: "Pan de Queso",
    description: "La producción programada aún no fue iniciada.",
  },
  {
    id: 3,
    title: "Venta pendiente de pago",
    type: "Ventas",
    priority: "Media",
    status: "Resuelta",
    date: "2026-03-23",
    relatedTo: "VTA-003",
    description: "La venta fue registrada a crédito y está pendiente de cobro.",
  },
];

const emptyForm = {
  title: "",
  type: "Inventario",
  priority: "Media",
  status: "Activa",
  date: "",
  relatedTo: "",
  description: "",
};

function TypeBadge({ value }) {
  const variants = {
    Inventario: "warning",
    Producción: "info",
    Ventas: "success",
    Sistema: "violet",
  };

  const icons = {
    Inventario: Package,
    Producción: Factory,
    Ventas: BadgeDollarSign,
    Sistema: Info,
  };

  return (
    <Badge
      variant={variants[value] || "neutral"}
      icon={icons[value] || Info}
    >
      {value}
    </Badge>
  );
}

function PriorityBadge({ value }) {
  const variants = {
    Alta: "danger",
    Media: "warning",
    Baja: "info",
  };

  const icons = {
    Alta: TriangleAlert,
    Media: CircleAlert,
    Baja: Info,
  };

  return (
    <Badge
      variant={variants[value] || "neutral"}
      icon={icons[value] || Info}
    >
      {value}
    </Badge>
  );
}

function StatusBadge({ value }) {
  const active = value === "Activa";

  return (
    <Badge
      variant={active ? "success" : "neutral"}
      icon={active ? CircleCheck : CircleX}
    >
      {value}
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

function AlertsPage() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [alertToDelete, setAlertToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredAlerts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return alerts;

    return alerts.filter(
      (item) =>
        item.title.toLowerCase().includes(term) ||
        item.type.toLowerCase().includes(term) ||
        item.priority.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.relatedTo.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
    );
  }, [alerts, search]);

  const stats = useMemo(() => {
    const total = alerts.length;
    const active = alerts.filter((a) => a.status === "Activa").length;
    const high = alerts.filter((a) => a.priority === "Alta").length;
    const resolved = alerts.filter((a) => a.status === "Resuelta").length;

    return { total, active, high, resolved };
  }, [alerts]);

  const openCreateModal = () => {
    setEditingAlert(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingAlert(item);
    setForm({
      title: item.title,
      type: item.type,
      priority: item.priority,
      status: item.status,
      date: item.date,
      relatedTo: item.relatedTo,
      description: item.description,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingAlert(null);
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

    if (!form.title.trim()) newErrors.title = "El título es obligatorio";
    if (!form.date.trim()) newErrors.date = "La fecha es obligatoria";
    if (!form.relatedTo.trim()) {
      newErrors.relatedTo = "La referencia es obligatoria";
    }
    if (!form.description.trim()) {
      newErrors.description = "La descripción es obligatoria";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      title: form.title,
      type: form.type,
      priority: form.priority,
      status: form.status,
      date: form.date,
      relatedTo: form.relatedTo,
      description: form.description,
    };

    if (editingAlert) {
      setAlerts((prev) =>
        prev.map((item) =>
          item.id === editingAlert.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setAlerts((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!alertToDelete) return;

    setAlerts((prev) => prev.filter((item) => item.id !== alertToDelete.id));
    setAlertToDelete(null);
  };

  const columns = [
    {
      key: "title",
      label: "Alerta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.title}</p>
          <p className="text-xs text-slate-500">{row.relatedTo}</p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Tipo",
      render: (row) => <TypeBadge value={row.type} />,
    },
    {
      key: "priority",
      label: "Prioridad",
      render: (row) => <PriorityBadge value={row.priority} />,
    },
    {
      key: "date",
      label: "Fecha",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{row.date}</span>
        </div>
      ),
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
          <button
            onClick={() => openEditModal(row)}
            className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
            title="Editar"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => setAlertToDelete(row)}
            className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
            title="Eliminar"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Alertas"
        subtitle="Gestión de alertas y notificaciones del sistema"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva alerta
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total alertas"
          value={stats.total}
          subtitle="Alertas registradas"
          icon={ClipboardList}
        />
        <StatCard
          title="Activas"
          value={stats.active}
          subtitle="Requieren atención"
          icon={Bell}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Prioridad alta"
          value={stats.high}
          subtitle="Críticas o urgentes"
          icon={ShieldAlert}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Resueltas"
          value={stats.resolved}
          subtitle="Ya atendidas"
          icon={CheckCircle2}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de alertas"
        subtitle="Administra prioridades, tipos y estado de cada alerta"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por alerta, tipo o prioridad..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredAlerts}
          emptyTitle="No hay alertas registradas"
          emptyDescription="Cuando registres alertas, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingAlert ? "Editar alerta" : "Nueva alerta"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <InputField
                label="Título de alerta"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Ej. Stock bajo de levadura"
                required
              />
              <FormError error={errors.title} />
            </div>

            <div>
              <SelectField
                label="Tipo"
                name="type"
                value={form.type}
                onChange={handleChange}
                options={["Inventario", "Producción", "Ventas", "Sistema"]}
              />
            </div>

            <div>
              <SelectField
                label="Prioridad"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                options={["Alta", "Media", "Baja"]}
              />
            </div>

            <div>
              <InputField
                label="Fecha"
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                required
              />
              <FormError error={errors.date} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Activa", "Resuelta"]}
              />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Relacionado con"
                name="relatedTo"
                value={form.relatedTo}
                onChange={handleChange}
                placeholder="Ej. Levadura / LOT-003 / VTA-003"
                required
              />
              <FormError error={errors.relatedTo} />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Descripción"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe el motivo de la alerta..."
              />
              <FormError error={errors.description} />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <Bell size={18} />
              Información de la alerta
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar y gestionar alertas importantes del sistema,
              como stock bajo, producción pendiente, ventas pendientes o eventos
              relevantes para la operación diaria.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingAlert ? "Guardar cambios" : "Registrar alerta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!alertToDelete}
        onClose={() => setAlertToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar alerta"
        message={
          alertToDelete
            ? `¿Seguro que deseas eliminar la alerta "${alertToDelete.title}"?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default AlertsPage;