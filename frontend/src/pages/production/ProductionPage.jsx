import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Factory,
  Package,
  Boxes,
  CircleCheck,
  CircleX,
  TriangleAlert,
  ClipboardList,
  Hash,
  CheckCircle2,
  AlertTriangle,
  TimerReset,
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

const initialProduction = [
  {
    id: 1,
    batchCode: "LOT-001",
    productionDate: "2026-03-21",
    recipeName: "Receta Pan Marraqueta",
    productName: "Pan Marraqueta",
    plannedQuantity: 500,
    producedQuantity: 480,
    wasteQuantity: 20,
    unit: "Unidades",
    status: "Completada",
    observations: "Producción estable, ligera merma por horneado.",
  },
  {
    id: 2,
    batchCode: "LOT-002",
    productionDate: "2026-03-22",
    recipeName: "Receta Pan Integral",
    productName: "Pan Integral",
    plannedQuantity: 220,
    producedQuantity: 210,
    wasteQuantity: 10,
    unit: "Unidades",
    status: "Completada",
    observations: "Fermentación correcta.",
  },
  {
    id: 3,
    batchCode: "LOT-003",
    productionDate: "2026-03-23",
    recipeName: "Receta Pan de Queso",
    productName: "Pan de Queso",
    plannedQuantity: 120,
    producedQuantity: 0,
    wasteQuantity: 0,
    unit: "Unidades",
    status: "Pendiente",
    observations: "Pendiente de iniciar turno.",
  },
];

const emptyForm = {
  batchCode: "",
  productionDate: "",
  recipeName: "",
  productName: "",
  plannedQuantity: "",
  producedQuantity: "",
  wasteQuantity: "",
  unit: "Unidades",
  status: "Pendiente",
  observations: "",
};

function StatusBadge({ value }) {
  const variants = {
    Pendiente: "warning",
    "En proceso": "info",
    Completada: "success",
    Cancelada: "danger",
  };

  const icons = {
    Pendiente: TriangleAlert,
    "En proceso": Factory,
    Completada: CircleCheck,
    Cancelada: CircleX,
  };

  return (
    <Badge
      variant={variants[value] || "neutral"}
      icon={icons[value] || ClipboardList}
    >
      {value}
    </Badge>
  );
}

function QuantityBadge({ value, unit, variant = "info" }) {
  return (
    <Badge variant={variant} icon={Boxes}>
      {value} {unit}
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

function ProductionPage() {
  const [production, setProduction] = useState(initialProduction);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduction, setEditingProduction] = useState(null);
  const [productionToDelete, setProductionToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredProduction = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return production;

    return production.filter(
      (item) =>
        item.batchCode.toLowerCase().includes(term) ||
        item.productionDate.toLowerCase().includes(term) ||
        item.recipeName.toLowerCase().includes(term) ||
        item.productName.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.observations.toLowerCase().includes(term)
    );
  }, [production, search]);

  const stats = useMemo(() => {
    const total = production.length;
    const completed = production.filter((p) => p.status === "Completada").length;
    const pending = production.filter((p) => p.status === "Pendiente").length;
    const totalProduced = production.reduce(
      (acc, item) => acc + Number(item.producedQuantity),
      0
    );

    return { total, completed, pending, totalProduced };
  }, [production]);

  const openCreateModal = () => {
    setEditingProduction(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingProduction(item);
    setForm({
      batchCode: item.batchCode,
      productionDate: item.productionDate,
      recipeName: item.recipeName,
      productName: item.productName,
      plannedQuantity: item.plannedQuantity,
      producedQuantity: item.producedQuantity,
      wasteQuantity: item.wasteQuantity,
      unit: item.unit,
      status: item.status,
      observations: item.observations,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingProduction(null);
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

    if (!form.batchCode.trim()) newErrors.batchCode = "El lote es obligatorio";
    if (!form.productionDate.trim()) newErrors.productionDate = "La fecha es obligatoria";
    if (!form.recipeName.trim()) newErrors.recipeName = "La receta es obligatoria";
    if (!form.productName.trim()) newErrors.productName = "El producto es obligatorio";

    if (form.plannedQuantity === "" || Number(form.plannedQuantity) < 0) {
      newErrors.plannedQuantity = "La cantidad planificada debe ser 0 o mayor";
    }

    if (form.producedQuantity === "" || Number(form.producedQuantity) < 0) {
      newErrors.producedQuantity = "La cantidad producida debe ser 0 o mayor";
    }

    if (form.wasteQuantity === "" || Number(form.wasteQuantity) < 0) {
      newErrors.wasteQuantity = "La merma debe ser 0 o mayor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      batchCode: form.batchCode,
      productionDate: form.productionDate,
      recipeName: form.recipeName,
      productName: form.productName,
      plannedQuantity: Number(form.plannedQuantity),
      producedQuantity: Number(form.producedQuantity),
      wasteQuantity: Number(form.wasteQuantity),
      unit: form.unit,
      status: form.status,
      observations: form.observations,
    };

    if (editingProduction) {
      setProduction((prev) =>
        prev.map((item) =>
          item.id === editingProduction.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setProduction((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!productionToDelete) return;

    setProduction((prev) =>
      prev.filter((item) => item.id !== productionToDelete.id)
    );
    setProductionToDelete(null);
  };

  const columns = [
    {
      key: "batchCode",
      label: "Lote",
      render: (row) => (
        <div>
          <p className="flex items-center gap-2 font-semibold text-slate-800">
            <Hash size={14} className="text-slate-400" />
            {row.batchCode}
          </p>
          <p className="text-xs text-slate-500">{row.productionDate}</p>
        </div>
      ),
    },
    {
      key: "recipeName",
      label: "Receta / Producto",
      render: (row) => (
        <div>
          <p className="font-medium text-slate-800">{row.recipeName}</p>
          <p className="text-xs text-slate-500">{row.productName}</p>
        </div>
      ),
    },
    {
      key: "plannedQuantity",
      label: "Planificado",
      render: (row) => (
        <QuantityBadge value={row.plannedQuantity} unit={row.unit} variant="info" />
      ),
    },
    {
      key: "producedQuantity",
      label: "Producido",
      render: (row) => (
        <QuantityBadge value={row.producedQuantity} unit={row.unit} variant="success" />
      ),
    },
    {
      key: "wasteQuantity",
      label: "Merma",
      render: (row) => (
        <QuantityBadge value={row.wasteQuantity} unit={row.unit} variant="danger" />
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
            onClick={() => setProductionToDelete(row)}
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
        title="Producción"
        subtitle="Control de lotes y producción diaria"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva producción
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total lotes"
          value={stats.total}
          subtitle="Registros de producción"
          icon={ClipboardList}
        />
        <StatCard
          title="Completadas"
          value={stats.completed}
          subtitle="Producción finalizada"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Pendientes"
          value={stats.pending}
          subtitle="Por iniciar o revisar"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Total producido"
          value={stats.totalProduced}
          subtitle="Unidades acumuladas"
          icon={TimerReset}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de producción"
        subtitle="Administra lotes, cantidades, mermas y estado del proceso"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por lote, receta o producto..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredProduction}
          emptyTitle="No hay producciones registradas"
          emptyDescription="Cuando registres lotes de producción, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingProduction ? "Editar producción" : "Nueva producción"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Código de lote"
                name="batchCode"
                value={form.batchCode}
                onChange={handleChange}
                placeholder="Ej. LOT-001"
                required
              />
              <FormError error={errors.batchCode} />
            </div>

            <div>
              <InputField
                label="Fecha de producción"
                name="productionDate"
                type="date"
                value={form.productionDate}
                onChange={handleChange}
                required
              />
              <FormError error={errors.productionDate} />
            </div>

            <div>
              <InputField
                label="Receta"
                name="recipeName"
                value={form.recipeName}
                onChange={handleChange}
                placeholder="Ej. Receta Pan Marraqueta"
                required
              />
              <FormError error={errors.recipeName} />
            </div>

            <div>
              <InputField
                label="Producto"
                name="productName"
                value={form.productName}
                onChange={handleChange}
                placeholder="Ej. Pan Marraqueta"
                required
              />
              <FormError error={errors.productName} />
            </div>

            <div>
              <InputField
                label="Cantidad planificada"
                name="plannedQuantity"
                type="number"
                value={form.plannedQuantity}
                onChange={handleChange}
                placeholder="Ej. 500"
                required
              />
              <FormError error={errors.plannedQuantity} />
            </div>

            <div>
              <InputField
                label="Cantidad producida"
                name="producedQuantity"
                type="number"
                value={form.producedQuantity}
                onChange={handleChange}
                placeholder="Ej. 480"
                required
              />
              <FormError error={errors.producedQuantity} />
            </div>

            <div>
              <InputField
                label="Merma"
                name="wasteQuantity"
                type="number"
                value={form.wasteQuantity}
                onChange={handleChange}
                placeholder="Ej. 20"
                required
              />
              <FormError error={errors.wasteQuantity} />
            </div>

            <div>
              <SelectField
                label="Unidad"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                options={["Unidades", "Kg", "Paquetes"]}
              />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Pendiente", "En proceso", "Completada", "Cancelada"]}
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Observaciones"
                name="observations"
                value={form.observations}
                onChange={handleChange}
                placeholder="Describe incidencias, resultados o notas del lote..."
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <Factory size={18} />
              Información de producción
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar la producción diaria por lotes, controlar
              cantidad planificada, cantidad real producida, merma del proceso
              y el estado de ejecución para cada jornada de trabajo.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Package size={16} className="text-[#1E3A5F]" />
                <span>Producto</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Boxes size={16} className="text-[#1E3A5F]" />
                <span>Cantidades</span>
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
              {editingProduction ? "Guardar cambios" : "Registrar producción"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!productionToDelete}
        onClose={() => setProductionToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar producción"
        message={
          productionToDelete
            ? `¿Seguro que deseas eliminar el lote ${productionToDelete.batchCode}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default ProductionPage;