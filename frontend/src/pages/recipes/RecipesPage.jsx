import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  BookOpen,
  ChefHat,
  CircleCheck,
  CircleX,
  Package,
  ClipboardList,
  Layers3,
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
const initialRecipes = [
  {
    id: 1,
    name: "Receta Pan Marraqueta",
    code: "REC-001",
    productName: "Pan Marraqueta",
    estimatedYield: 500,
    yieldUnit: "Unidades",
    preparationTime: 120,
    status: "Activa",
    observations: "Fermentación media y horneado uniforme.",
  },
  {
    id: 2,
    name: "Receta Pan Integral",
    code: "REC-002",
    productName: "Pan Integral",
    estimatedYield: 220,
    yieldUnit: "Unidades",
    preparationTime: 150,
    status: "Activa",
    observations: "Mayor hidratación de masa.",
  },
  {
    id: 3,
    name: "Receta Pan de Queso",
    code: "REC-003",
    productName: "Pan de Queso",
    estimatedYield: 120,
    yieldUnit: "Unidades",
    preparationTime: 90,
    status: "Inactiva",
    observations: "Producto especial de rotación media.",
  },
];

const emptyForm = {
  name: "",
  code: "",
  productName: "",
  estimatedYield: "",
  yieldUnit: "Unidades",
  preparationTime: "",
  status: "Activa",
  observations: "",
};

function StatusBadge({ value }) {
  const active = value === "Activa";

  return (
    <Badge
      variant={active ? "success" : "danger"}
      icon={active ? CircleCheck : CircleX}
    >
      {value}
    </Badge>
  );
}

function YieldBadge({ value, unit }) {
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

function RecipesPage() {
  const [recipes, setRecipes] = useState(initialRecipes);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredRecipes = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return recipes;

    return recipes.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.code.toLowerCase().includes(term) ||
        item.productName.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.observations.toLowerCase().includes(term)
    );
  }, [recipes, search]);

  const stats = useMemo(() => {
    const total = recipes.length;
    const active = recipes.filter((r) => r.status === "Activa").length;
    const inactive = recipes.filter((r) => r.status === "Inactiva").length;
    const avgTime =
      recipes.length > 0
        ? Math.round(
            recipes.reduce((acc, item) => acc + Number(item.preparationTime), 0) /
              recipes.length
          )
        : 0;

    return { total, active, inactive, avgTime };
  }, [recipes]);

  const openCreateModal = () => {
    setEditingRecipe(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingRecipe(item);
    setForm({
      name: item.name,
      code: item.code,
      productName: item.productName,
      estimatedYield: item.estimatedYield,
      yieldUnit: item.yieldUnit,
      preparationTime: item.preparationTime,
      status: item.status,
      observations: item.observations,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingRecipe(null);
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
    if (!form.code.trim()) newErrors.code = "El código es obligatorio";
    if (!form.productName.trim()) {
      newErrors.productName = "El producto es obligatorio";
    }

    if (form.estimatedYield === "" || Number(form.estimatedYield) <= 0) {
      newErrors.estimatedYield = "El rendimiento debe ser mayor a 0";
    }

    if (form.preparationTime === "" || Number(form.preparationTime) <= 0) {
      newErrors.preparationTime = "El tiempo debe ser mayor a 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      name: form.name,
      code: form.code,
      productName: form.productName,
      estimatedYield: Number(form.estimatedYield),
      yieldUnit: form.yieldUnit,
      preparationTime: Number(form.preparationTime),
      status: form.status,
      observations: form.observations,
    };

    if (editingRecipe) {
      setRecipes((prev) =>
        prev.map((item) =>
          item.id === editingRecipe.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setRecipes((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!recipeToDelete) return;

    setRecipes((prev) =>
      prev.filter((item) => item.id !== recipeToDelete.id)
    );
    setRecipeToDelete(null);
  };

  const columns = [
    {
      key: "name",
      label: "Receta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-xs text-slate-500">{row.code}</p>
        </div>
      ),
    },
    {
      key: "productName",
      label: "Producto",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <ChefHat size={15} className="text-[#1E3A5F]" />
          <span>{row.productName}</span>
        </div>
      ),
    },
    {
      key: "estimatedYield",
      label: "Rendimiento",
      render: (row) => (
        <YieldBadge value={row.estimatedYield} unit={row.yieldUnit} />
      ),
    },
    {
      key: "preparationTime",
      label: "Tiempo prep.",
      render: (row) => (
        <span className="font-medium text-slate-700">
          {row.preparationTime} min
        </span>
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
            onClick={() => setRecipeToDelete(row)}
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
        title="Recetas"
        subtitle="Gestión de fórmulas de producción"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva receta
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total recetas"
          value={stats.total}
          subtitle="Recetas registradas"
          icon={ClipboardList}
        />
        <StatCard
          title="Activas"
          value={stats.active}
          subtitle="Disponibles para producir"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivas"
          value={stats.inactive}
          subtitle="Fuera de uso actual"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Tiempo promedio"
          value={`${stats.avgTime} min`}
          subtitle="Preparación estimada"
          icon={TimerReset}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de recetas"
        subtitle="Administra productos, rendimiento, tiempos y estado de las recetas"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por receta, código o producto..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredRecipes}
          emptyTitle="No hay recetas registradas"
          emptyDescription="Cuando registres recetas, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingRecipe ? "Editar receta" : "Nueva receta"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Nombre de receta"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ej. Receta Pan Marraqueta"
                required
              />
              <FormError error={errors.name} />
            </div>

            <div>
              <InputField
                label="Código"
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Ej. REC-001"
                required
              />
              <FormError error={errors.code} />
            </div>

            <div>
              <InputField
                label="Producto asociado"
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
                label="Rendimiento estimado"
                name="estimatedYield"
                type="number"
                value={form.estimatedYield}
                onChange={handleChange}
                placeholder="Ej. 500"
                required
              />
              <FormError error={errors.estimatedYield} />
            </div>

            <div>
              <SelectField
                label="Unidad de rendimiento"
                name="yieldUnit"
                value={form.yieldUnit}
                onChange={handleChange}
                options={["Unidades", "Kg", "Paquetes"]}
              />
            </div>

            <div>
              <InputField
                label="Tiempo de preparación (min)"
                name="preparationTime"
                type="number"
                value={form.preparationTime}
                onChange={handleChange}
                placeholder="Ej. 120"
                required
              />
              <FormError error={errors.preparationTime} />
            </div>

            <div className="md:col-span-2">
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Activa", "Inactiva"]}
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Observaciones"
                name="observations"
                value={form.observations}
                onChange={handleChange}
                placeholder="Describe detalles importantes de la receta..."
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <BookOpen size={18} />
              Información de la receta
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar la fórmula base de producción para cada
              producto, controlar el rendimiento estimado, el tiempo de
              preparación y observaciones relevantes del proceso.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <ChefHat size={16} className="text-[#1E3A5F]" />
                <span>Producto final</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Layers3 size={16} className="text-[#1E3A5F]" />
                <span>Rendimiento</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <ClipboardList size={16} className="text-[#1E3A5F]" />
                <span>Proceso</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingRecipe ? "Guardar cambios" : "Registrar receta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!recipeToDelete}
        onClose={() => setRecipeToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar receta"
        message={
          recipeToDelete
            ? `¿Seguro que deseas eliminar ${recipeToDelete.name}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default RecipesPage;