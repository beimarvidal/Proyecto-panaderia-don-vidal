import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  FileBarChart2,
  CalendarDays,
  CircleCheck,
  CircleX,
  FileText,
  UserRound,
  BadgeDollarSign,
  BarChart3,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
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

const initialReports = [
  {
    id: 1,
    name: "Reporte de Ventas Diarias",
    type: "Ventas",
    period: "Diario",
    generatedDate: "2026-03-24",
    generatedBy: "Beimar",
    totalAmount: 2480,
    status: "Generado",
    summary: "Resumen de ventas del día con montos y productos más vendidos.",
  },
  {
    id: 2,
    name: "Reporte de Compras Semanal",
    type: "Compras",
    period: "Semanal",
    generatedDate: "2026-03-23",
    generatedBy: "Administrador",
    totalAmount: 3560.5,
    status: "Generado",
    summary: "Compras realizadas a proveedores durante la semana.",
  },
  {
    id: 3,
    name: "Reporte de Producción Mensual",
    type: "Producción",
    period: "Mensual",
    generatedDate: "2026-03-22",
    generatedBy: "Supervisor",
    totalAmount: 0,
    status: "Pendiente",
    summary: "Producción total por lotes y rendimiento mensual.",
  },
];

const emptyForm = {
  name: "",
  type: "Ventas",
  period: "Diario",
  generatedDate: "",
  generatedBy: "",
  totalAmount: "",
  status: "Generado",
  summary: "",
};

function TypeBadge({ value }) {
  const variants = {
    Ventas: "success",
    Compras: "info",
    Producción: "warning",
    Inventario: "violet",
    General: "neutral",
  };

  return <Badge variant={variants[value] || "neutral"}>{value}</Badge>;
}

function StatusBadge({ value }) {
  const generated = value === "Generado";

  return (
    <Badge
      variant={generated ? "success" : "warning"}
      icon={generated ? CircleCheck : CircleX}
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

function ReportsPage() {
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [reportToDelete, setReportToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredReports = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return reports;

    return reports.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.type.toLowerCase().includes(term) ||
        item.period.toLowerCase().includes(term) ||
        item.generatedBy.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.summary.toLowerCase().includes(term)
    );
  }, [reports, search]);

  const stats = useMemo(() => {
    const total = reports.length;
    const generated = reports.filter((r) => r.status === "Generado").length;
    const pending = reports.filter((r) => r.status === "Pendiente").length;
    const totalAmount = reports.reduce(
      (acc, item) => acc + Number(item.totalAmount || 0),
      0
    );

    return { total, generated, pending, totalAmount };
  }, [reports]);

  const openCreateModal = () => {
    setEditingReport(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingReport(item);
    setForm({
      name: item.name,
      type: item.type,
      period: item.period,
      generatedDate: item.generatedDate,
      generatedBy: item.generatedBy,
      totalAmount: item.totalAmount,
      status: item.status,
      summary: item.summary,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingReport(null);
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

    if (!form.name.trim()) newErrors.name = "El nombre es obligatorio";
    if (!form.generatedDate.trim()) {
      newErrors.generatedDate = "La fecha es obligatoria";
    }
    if (!form.generatedBy.trim()) {
      newErrors.generatedBy = "El responsable es obligatorio";
    }
    if (!form.summary.trim()) newErrors.summary = "El resumen es obligatorio";

    if (form.totalAmount === "" || Number(form.totalAmount) < 0) {
      newErrors.totalAmount = "El total debe ser 0 o mayor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      name: form.name,
      type: form.type,
      period: form.period,
      generatedDate: form.generatedDate,
      generatedBy: form.generatedBy,
      totalAmount: Number(form.totalAmount),
      status: form.status,
      summary: form.summary,
    };

    if (editingReport) {
      setReports((prev) =>
        prev.map((item) =>
          item.id === editingReport.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setReports((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!reportToDelete) return;

    setReports((prev) => prev.filter((item) => item.id !== reportToDelete.id));
    setReportToDelete(null);
  };

  const columns = [
    {
      key: "name",
      label: "Reporte",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-xs text-slate-500">{row.period}</p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Tipo",
      render: (row) => <TypeBadge value={row.type} />,
    },
    {
      key: "generatedDate",
      label: "Fecha",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{row.generatedDate}</span>
        </div>
      ),
    },
    {
      key: "generatedBy",
      label: "Responsable",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <UserRound size={15} className="text-slate-400" />
          <span>{row.generatedBy}</span>
        </div>
      ),
    },
    {
      key: "totalAmount",
      label: "Total",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <BadgeDollarSign size={15} className="text-[#1E3A5F]" />
          <span className="font-semibold">Bs {row.totalAmount}</span>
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
            onClick={() => setReportToDelete(row)}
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
        title="Reportes"
        subtitle="Gestión de reportes y resúmenes del sistema"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nuevo reporte
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total reportes"
          value={stats.total}
          subtitle="Reportes registrados"
          icon={ClipboardList}
        />
        <StatCard
          title="Generados"
          value={stats.generated}
          subtitle="Reportes disponibles"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Pendientes"
          value={stats.pending}
          subtitle="Por finalizar"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Total relacionado"
          value={`Bs ${stats.totalAmount.toFixed(2)}`}
          subtitle="Monto consolidado"
          icon={FolderKanban}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de reportes"
        subtitle="Administra reportes por área, período y estado"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por reporte, tipo o responsable..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredReports}
          emptyTitle="No hay reportes registrados"
          emptyDescription="Cuando registres reportes, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingReport ? "Editar reporte" : "Nuevo reporte"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <InputField
                label="Nombre del reporte"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ej. Reporte de Ventas Diarias"
                required
              />
              <FormError error={errors.name} />
            </div>

            <div>
              <SelectField
                label="Tipo"
                name="type"
                value={form.type}
                onChange={handleChange}
                options={["Ventas", "Compras", "Producción", "Inventario", "General"]}
              />
            </div>

            <div>
              <SelectField
                label="Período"
                name="period"
                value={form.period}
                onChange={handleChange}
                options={["Diario", "Semanal", "Mensual", "Anual"]}
              />
            </div>

            <div>
              <InputField
                label="Fecha de generación"
                name="generatedDate"
                type="date"
                value={form.generatedDate}
                onChange={handleChange}
                required
              />
              <FormError error={errors.generatedDate} />
            </div>

            <div>
              <InputField
                label="Responsable"
                name="generatedBy"
                value={form.generatedBy}
                onChange={handleChange}
                placeholder="Ej. Beimar"
                required
              />
              <FormError error={errors.generatedBy} />
            </div>

            <div>
              <InputField
                label="Total relacionado"
                name="totalAmount"
                type="number"
                value={form.totalAmount}
                onChange={handleChange}
                placeholder="Ej. 2500"
                required
              />
              <FormError error={errors.totalAmount} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Generado", "Pendiente"]}
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Resumen"
                name="summary"
                value={form.summary}
                onChange={handleChange}
                placeholder="Describe brevemente el contenido del reporte..."
              />
              <FormError error={errors.summary} />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <FileBarChart2 size={18} />
              Información del reporte
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar reportes generados por el sistema para
              ventas, compras, producción o inventario, controlando su período,
              responsable, resumen y estado.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <BarChart3 size={16} className="text-[#1E3A5F]" />
                <span>Análisis</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <FileText size={16} className="text-[#1E3A5F]" />
                <span>Resumen</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <ClipboardList size={16} className="text-[#1E3A5F]" />
                <span>Seguimiento</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingReport ? "Guardar cambios" : "Registrar reporte"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!reportToDelete}
        onClose={() => setReportToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar reporte"
        message={
          reportToDelete
            ? `¿Seguro que deseas eliminar el reporte "${reportToDelete.name}"?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default ReportsPage;