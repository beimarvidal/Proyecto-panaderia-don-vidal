import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  TrendingUp,
  Package,
  Brain,
  BadgeCheck,
  TriangleAlert,
  CircleCheck,
  CircleX,
  Lightbulb,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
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

const initialPredictions = [
  {
    id: 1,
    productName: "Pan Marraqueta",
    predictionDate: "2026-03-25",
    estimatedDemand: 1450,
    unit: "Unidades",
    confidenceLevel: "Alta",
    recommendation: "Aumentar producción",
    status: "Generada",
    observations: "La demanda sube por alta rotación matutina.",
  },
  {
    id: 2,
    productName: "Pan Integral",
    predictionDate: "2026-03-25",
    estimatedDemand: 320,
    unit: "Unidades",
    confidenceLevel: "Media",
    recommendation: "Mantener producción",
    status: "Generada",
    observations: "Comportamiento estable respecto a la semana anterior.",
  },
  {
    id: 3,
    productName: "Pan de Queso",
    predictionDate: "2026-03-25",
    estimatedDemand: 90,
    unit: "Unidades",
    confidenceLevel: "Baja",
    recommendation: "Reducir producción",
    status: "Pendiente",
    observations: "Histórico irregular y menor rotación reciente.",
  },
];

const emptyForm = {
  productName: "",
  predictionDate: "",
  estimatedDemand: "",
  unit: "Unidades",
  confidenceLevel: "Media",
  recommendation: "Mantener producción",
  status: "Generada",
  observations: "",
};

function ConfidenceBadge({ value }) {
  const variants = {
    Alta: "success",
    Media: "warning",
    Baja: "danger",
  };

  const icons = {
    Alta: BadgeCheck,
    Media: Brain,
    Baja: TriangleAlert,
  };

  return (
    <Badge
      variant={variants[value] || "neutral"}
      icon={icons[value] || Brain}
    >
      {value}
    </Badge>
  );
}

function RecommendationBadge({ value }) {
  const variants = {
    "Aumentar producción": "info",
    "Mantener producción": "violet",
    "Reducir producción": "danger",
  };

  return (
    <Badge variant={variants[value] || "neutral"} icon={Lightbulb}>
      {value}
    </Badge>
  );
}

function StatusBadge({ value }) {
  const generated = value === "Generada";

  return (
    <Badge
      variant={generated ? "success" : "warning"}
      icon={generated ? CircleCheck : CircleX}
    >
      {value}
    </Badge>
  );
}

function DemandBadge({ value, unit }) {
  return (
    <Badge variant="info" icon={Package}>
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

function PredictionsPage() {
  const [predictions, setPredictions] = useState(initialPredictions);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPrediction, setEditingPrediction] = useState(null);
  const [predictionToDelete, setPredictionToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredPredictions = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return predictions;

    return predictions.filter(
      (item) =>
        item.productName.toLowerCase().includes(term) ||
        item.predictionDate.toLowerCase().includes(term) ||
        item.confidenceLevel.toLowerCase().includes(term) ||
        item.recommendation.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.observations.toLowerCase().includes(term)
    );
  }, [predictions, search]);

  const stats = useMemo(() => {
    const total = predictions.length;
    const generated = predictions.filter((p) => p.status === "Generada").length;
    const highConfidence = predictions.filter(
      (p) => p.confidenceLevel === "Alta"
    ).length;
    const totalDemand = predictions.reduce(
      (acc, item) => acc + Number(item.estimatedDemand),
      0
    );

    return { total, generated, highConfidence, totalDemand };
  }, [predictions]);

  const openCreateModal = () => {
    setEditingPrediction(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingPrediction(item);
    setForm({
      productName: item.productName,
      predictionDate: item.predictionDate,
      estimatedDemand: item.estimatedDemand,
      unit: item.unit,
      confidenceLevel: item.confidenceLevel,
      recommendation: item.recommendation,
      status: item.status,
      observations: item.observations,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingPrediction(null);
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

    if (!form.productName.trim()) {
      newErrors.productName = "El producto es obligatorio";
    }

    if (!form.predictionDate.trim()) {
      newErrors.predictionDate = "La fecha es obligatoria";
    }

    if (form.estimatedDemand === "" || Number(form.estimatedDemand) < 0) {
      newErrors.estimatedDemand = "La demanda debe ser 0 o mayor";
    }

    if (!form.observations.trim()) {
      newErrors.observations = "La observación es obligatoria";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      productName: form.productName,
      predictionDate: form.predictionDate,
      estimatedDemand: Number(form.estimatedDemand),
      unit: form.unit,
      confidenceLevel: form.confidenceLevel,
      recommendation: form.recommendation,
      status: form.status,
      observations: form.observations,
    };

    if (editingPrediction) {
      setPredictions((prev) =>
        prev.map((item) =>
          item.id === editingPrediction.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setPredictions((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!predictionToDelete) return;

    setPredictions((prev) =>
      prev.filter((item) => item.id !== predictionToDelete.id)
    );
    setPredictionToDelete(null);
  };

  const columns = [
    {
      key: "productName",
      label: "Producto",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.productName}</p>
          <p className="text-xs text-slate-500">{row.predictionDate}</p>
        </div>
      ),
    },
    {
      key: "estimatedDemand",
      label: "Demanda estimada",
      render: (row) => (
        <DemandBadge value={row.estimatedDemand} unit={row.unit} />
      ),
    },
    {
      key: "confidenceLevel",
      label: "Confianza",
      render: (row) => <ConfidenceBadge value={row.confidenceLevel} />,
    },
    {
      key: "recommendation",
      label: "Recomendación",
      render: (row) => <RecommendationBadge value={row.recommendation} />,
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
            onClick={() => setPredictionToDelete(row)}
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
        title="Predicción"
        subtitle="Gestión de predicciones de demanda con machine learning"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva predicción
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total predicciones"
          value={stats.total}
          subtitle="Predicciones registradas"
          icon={ClipboardList}
        />
        <StatCard
          title="Generadas"
          value={stats.generated}
          subtitle="Predicciones listas"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Confianza alta"
          value={stats.highConfidence}
          subtitle="Mayor certeza del modelo"
          icon={Brain}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
        <StatCard
          title="Demanda total"
          value={stats.totalDemand}
          subtitle="Demanda estimada acumulada"
          icon={Sparkles}
          iconClassName="bg-violet-100 text-violet-700"
          valueClassName="text-violet-700"
        />
      </div>

      <TableContainer
        title="Lista de predicciones"
        subtitle="Administra demanda estimada, confianza y recomendaciones"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por producto, confianza o recomendación..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredPredictions}
          emptyTitle="No hay predicciones registradas"
          emptyDescription="Cuando registres predicciones, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingPrediction ? "Editar predicción" : "Nueva predicción"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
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
                label="Fecha de predicción"
                name="predictionDate"
                type="date"
                value={form.predictionDate}
                onChange={handleChange}
                required
              />
              <FormError error={errors.predictionDate} />
            </div>

            <div>
              <InputField
                label="Demanda estimada"
                name="estimatedDemand"
                type="number"
                value={form.estimatedDemand}
                onChange={handleChange}
                placeholder="Ej. 1500"
                required
              />
              <FormError error={errors.estimatedDemand} />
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
                label="Nivel de confianza"
                name="confidenceLevel"
                value={form.confidenceLevel}
                onChange={handleChange}
                options={["Alta", "Media", "Baja"]}
              />
            </div>

            <div>
              <SelectField
                label="Recomendación"
                name="recommendation"
                value={form.recommendation}
                onChange={handleChange}
                options={[
                  "Aumentar producción",
                  "Mantener producción",
                  "Reducir producción",
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Generada", "Pendiente"]}
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Observaciones"
                name="observations"
                value={form.observations}
                onChange={handleChange}
                placeholder="Describe el criterio o interpretación de la predicción..."
              />
              <FormError error={errors.observations} />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <TrendingUp size={18} />
              Información de la predicción
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar la demanda estimada de productos usando
              análisis predictivo, junto con el nivel de confianza y una
              recomendación operativa para apoyar la producción diaria.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Brain size={16} className="text-[#1E3A5F]" />
                <span>Modelo inteligente</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Package size={16} className="text-[#1E3A5F]" />
                <span>Demanda</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Lightbulb size={16} className="text-[#1E3A5F]" />
                <span>Recomendación</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingPrediction ? "Guardar cambios" : "Registrar predicción"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!predictionToDelete}
        onClose={() => setPredictionToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar predicción"
        message={
          predictionToDelete
            ? `¿Seguro que deseas eliminar la predicción de ${predictionToDelete.productName}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default PredictionsPage;