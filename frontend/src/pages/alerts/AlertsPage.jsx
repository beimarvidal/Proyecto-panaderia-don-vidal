import { useEffect, useMemo, useState } from "react";
import {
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
  RotateCcw,
  RefreshCw,
  Siren,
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

import {
  getAlertasActivas,
  getAlertas,
  getAlertasInactivas,
  getAlertasPendientes,
  createAlerta,
  generarAlertasStockMinimo,
  marcarAlertaAtendida,
  reabrirAlerta,
  deleteAlerta,
  restoreAlerta,
} from "../../services/alertService";

const emptyForm = {
  tipoAlerta: "stock_minimo",
  mensaje: "",
  prioridad: "media",
  referenciaId: "",
  referenciaTabla: "",
};

function TypeBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const variants = {
    stock_minimo: "warning",
    inventario: "warning",
    produccion: "info",
    ventas: "success",
    sistema: "violet",
  };

  const icons = {
    stock_minimo: Package,
    inventario: Package,
    produccion: Factory,
    ventas: BadgeDollarSign,
    sistema: Info,
  };

  return (
    <Badge
      variant={variants[normalized] || "neutral"}
      icon={icons[normalized] || Info}
    >
      {value || "-"}
    </Badge>
  );
}

function PriorityBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const variants = {
    critica: "danger",
    alta: "danger",
    media: "warning",
    baja: "info",
  };

  const icons = {
    critica: Siren,
    alta: TriangleAlert,
    media: CircleAlert,
    baja: Info,
  };

  return (
    <Badge
      variant={variants[normalized] || "neutral"}
      icon={icons[normalized] || Info}
    >
      {value || "-"}
    </Badge>
  );
}

function StatusBadge({ atendida, activo }) {
  if (!activo) {
    return (
      <Badge variant="neutral" icon={CircleX}>
        Inactiva
      </Badge>
    );
  }

  return (
    <Badge
      variant={atendida ? "success" : "warning"}
      icon={atendida ? CircleCheck : AlertTriangle}
    >
      {atendida ? "Atendida" : "Pendiente"}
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
  min,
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
        min={min}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
        value={value}
        onChange={onChange}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {options.map((option) => (
          <option key={option.value ?? option} value={option.value ?? option}>
            {option.label ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatDateTime(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString("es-BO");
  } catch {
    return value;
  }
}

function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("activas");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState(null);
  const [alertToRestore, setAlertToRestore] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadAlertsByTab(tab);
  }, [tab]);

  const loadAlertsByTab = async (currentTab) => {
    try {
      setLoading(true);
      setPageError("");

      let data = [];

      if (currentTab === "pendientes") {
        data = await getAlertasPendientes();
      } else if (currentTab === "inactivas") {
        data = await getAlertasInactivas();
      } else if (currentTab === "all") {
        data = await getAlertas();
      } else {
        data = await getAlertasActivas();
      }

      setAlerts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setPageError(
        error?.message || "No se pudieron cargar las alertas del sistema."
      );
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAlerts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return alerts;

    return alerts.filter((item) => {
      return (
        (item.tipoAlerta || "").toLowerCase().includes(term) ||
        (item.mensaje || "").toLowerCase().includes(term) ||
        (item.prioridad || "").toLowerCase().includes(term) ||
        (item.referenciaTabla || "").toLowerCase().includes(term) ||
        String(item.referenciaId || "").includes(term) ||
        (item.atendida ? "atendida" : "pendiente").includes(term) ||
        (item.activo ? "activa" : "inactiva").includes(term)
      );
    });
  }, [alerts, search]);

  const stats = useMemo(() => {
    const total = alerts.length;
    const pending = alerts.filter((a) => a.activo && !a.atendida).length;
    const critical = alerts.filter(
      (a) => a.activo && (a.prioridad || "").toLowerCase() === "critica"
    ).length;
    const attended = alerts.filter((a) => a.activo && a.atendida).length;

    return { total, pending, critical, attended };
  }, [alerts]);

  const openCreateModal = () => {
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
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

    if (!form.tipoAlerta.trim()) {
      newErrors.tipoAlerta = "El tipo de alerta es obligatorio";
    }

    if (!form.mensaje.trim()) {
      newErrors.mensaje = "El mensaje es obligatorio";
    }

    if (form.referenciaId !== "" && Number(form.referenciaId) < 0) {
      newErrors.referenciaId = "La referencia no puede ser negativa";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildPayload = () => ({
    tipoAlerta: form.tipoAlerta.trim(),
    mensaje: form.mensaje.trim(),
    prioridad: form.prioridad.trim().toLowerCase(),
    referenciaId: form.referenciaId === "" ? null : Number(form.referenciaId),
    referenciaTabla: form.referenciaTabla.trim() || null,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setPageError("");
      setSuccessMessage("");

      await createAlerta(buildPayload());
      await loadAlertsByTab(tab);
      closeFormModal();

      setSuccessMessage("Alerta creada correctamente.");
    } catch (error) {
      console.error(error);
      setPageError(error?.message || "No se pudo registrar la alerta.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateStockAlerts = async () => {
    try {
      setPageError("");
      setSuccessMessage("");

      const generated = await generarAlertasStockMinimo();
      await loadAlertsByTab(tab);

      setSuccessMessage(
        `Generación completada. Alertas nuevas creadas: ${generated ?? 0}.`
      );
    } catch (error) {
      console.error(error);
      setPageError(
        error?.message || "No se pudieron generar las alertas de stock mínimo."
      );
    }
  };

  const handleAttend = async (row) => {
    try {
      setPageError("");
      setSuccessMessage("");

      await marcarAlertaAtendida(row.id);
      await loadAlertsByTab(tab);

      setSuccessMessage("Alerta marcada como atendida.");
    } catch (error) {
      console.error(error);
      setPageError(error?.message || "No se pudo marcar la alerta como atendida.");
    }
  };

  const handleReopen = async (row) => {
    try {
      setPageError("");
      setSuccessMessage("");

      await reabrirAlerta(row.id);
      await loadAlertsByTab(tab);

      setSuccessMessage("Alerta reabierta correctamente.");
    } catch (error) {
      console.error(error);
      setPageError(error?.message || "No se pudo reabrir la alerta.");
    }
  };

  const handleDelete = async () => {
    if (!alertToDelete) return;

    try {
      setPageError("");
      setSuccessMessage("");

      await deleteAlerta(alertToDelete.id, {
        motivoBaja: "Baja lógica desde frontend",
      });

      setAlertToDelete(null);
      await loadAlertsByTab(tab);
      setSuccessMessage("Alerta dada de baja correctamente.");
    } catch (error) {
      console.error(error);
      setPageError(error?.message || "No se pudo dar de baja la alerta.");
    }
  };

  const handleRestore = async () => {
    if (!alertToRestore) return;

    try {
      setPageError("");
      setSuccessMessage("");

      await restoreAlerta(alertToRestore.id);

      setAlertToRestore(null);
      await loadAlertsByTab(tab);
      setSuccessMessage("Alerta restaurada correctamente.");
    } catch (error) {
      console.error(error);
      setPageError(error?.message || "No se pudo restaurar la alerta.");
    }
  };

  const columns = [
    {
      key: "mensaje",
      label: "Alerta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {row.mensaje}
          </p>
          <p className="text-xs text-slate-500">
            Ref: {row.referenciaTabla || "-"} / {row.referenciaId ?? "-"}
          </p>
        </div>
      ),
    },
    {
      key: "tipoAlerta",
      label: "Tipo",
      render: (row) => <TypeBadge value={row.tipoAlerta} />,
    },
    {
      key: "prioridad",
      label: "Prioridad",
      render: (row) => <PriorityBadge value={row.prioridad} />,
    },
    {
      key: "fechaAlerta",
      label: "Fecha",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{formatDateTime(row.fechaAlerta)}</span>
        </div>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (row) => (
        <StatusBadge atendida={row.atendida} activo={row.activo} />
      ),
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          {row.activo && !row.atendida && (
            <button
              onClick={() => handleAttend(row)}
              className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
              title="Marcar atendida"
              type="button"
            >
              <CircleCheck size={16} />
            </button>
          )}

          {row.activo && row.atendida && (
            <button
              onClick={() => handleReopen(row)}
              className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
              title="Reabrir"
              type="button"
            >
              <RefreshCw size={16} />
            </button>
          )}

          {row.activo ? (
            <button
              onClick={() => setAlertToDelete(row)}
              className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
              title="Dar de baja"
              type="button"
            >
              <Trash2 size={16} />
            </button>
          ) : (
            <button
              onClick={() => setAlertToRestore(row)}
              className="rounded-xl bg-sky-100 p-2 text-sky-700 transition hover:bg-sky-200"
              title="Restaurar"
              type="button"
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
        title="Alertas"
        subtitle="Gestión de alertas y notificaciones del sistema"
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleGenerateStockAlerts}
              variant="outline"
              className="gap-2"
            >
              <Bell size={18} />
              Generar stock mínimo
            </Button>
            <Button onClick={openCreateModal} className="gap-2">
              <Plus size={18} />
              Nueva alerta
            </Button>
          </div>
        }
      />

      {!!pageError && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {!!successMessage && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total alertas"
          value={stats.total}
          subtitle="Alertas en la vista actual"
          icon={ClipboardList}
        />
        <StatCard
          title="Pendientes"
          value={stats.pending}
          subtitle="Requieren atención"
          icon={Bell}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Críticas"
          value={stats.critical}
          subtitle="Mayor urgencia"
          icon={ShieldAlert}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Atendidas"
          value={stats.attended}
          subtitle="Ya revisadas"
          icon={CheckCircle2}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={tab === "activas" ? "primary" : "outline"}
          onClick={() => setTab("activas")}
        >
          Activas
        </Button>

        <Button
          variant={tab === "pendientes" ? "primary" : "outline"}
          onClick={() => setTab("pendientes")}
        >
          Pendientes
        </Button>

        <Button
          variant={tab === "inactivas" ? "primary" : "outline"}
          onClick={() => setTab("inactivas")}
        >
          Inactivas
        </Button>

        <Button
          variant={tab === "all" ? "primary" : "outline"}
          onClick={() => setTab("all")}
        >
          Todas
        </Button>
      </div>

      <TableContainer
        title="Lista de alertas"
        subtitle="Administra prioridades, tipos y estado de cada alerta"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por mensaje, tipo, prioridad o referencia..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredAlerts}
          loading={loading}
          emptyTitle="No hay alertas registradas"
          emptyDescription="Cuando se generen o registres alertas, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title="Nueva alerta"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Tipo de alerta"
                name="tipoAlerta"
                value={form.tipoAlerta}
                onChange={handleChange}
                options={[
                  { value: "stock_minimo", label: "Stock mínimo" },
                  { value: "inventario", label: "Inventario" },
                  { value: "produccion", label: "Producción" },
                  { value: "ventas", label: "Ventas" },
                  { value: "sistema", label: "Sistema" },
                ]}
              />
              <FormError error={errors.tipoAlerta} />
            </div>

            <div>
              <SelectField
                label="Prioridad"
                name="prioridad"
                value={form.prioridad}
                onChange={handleChange}
                options={[
                  { value: "baja", label: "Baja" },
                  { value: "media", label: "Media" },
                  { value: "alta", label: "Alta" },
                  { value: "critica", label: "Crítica" },
                ]}
              />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Mensaje"
                name="mensaje"
                value={form.mensaje}
                onChange={handleChange}
                placeholder="Ej. La harina alcanzó o bajó del stock mínimo"
                required
              />
              <FormError error={errors.mensaje} />
            </div>

            <div>
              <InputField
                label="Referencia ID"
                name="referenciaId"
                type="number"
                value={form.referenciaId}
                onChange={handleChange}
                placeholder="Ej. 5"
                min="0"
              />
              <FormError error={errors.referenciaId} />
            </div>

            <div>
              <InputField
                label="Referencia tabla"
                name="referenciaTabla"
                value={form.referenciaTabla}
                onChange={handleChange}
                placeholder="Ej. materias_primas"
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Descripción adicional"
                name="mensaje"
                value={form.mensaje}
                onChange={handleChange}
                placeholder="Describe el motivo o contexto de la alerta..."
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <Bell size={18} />
              Información de la alerta
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar alertas manuales o generar alertas
              automáticas de stock mínimo desde el backend.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Guardando..." : "Registrar alerta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!alertToDelete}
        onClose={() => setAlertToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja alerta"
        message={
          alertToDelete
            ? `¿Seguro que deseas dar de baja esta alerta?`
            : ""
        }
      />

      <ConfirmDialog
        isOpen={!!alertToRestore}
        onClose={() => setAlertToRestore(null)}
        onConfirm={handleRestore}
        title="Restaurar alerta"
        message={
          alertToRestore
            ? `¿Seguro que deseas restaurar esta alerta?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default AlertsPage;