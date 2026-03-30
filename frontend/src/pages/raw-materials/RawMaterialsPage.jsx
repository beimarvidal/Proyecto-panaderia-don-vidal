import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Wheat,
  TriangleAlert,
  CircleCheck,
  CircleX,
  Package,
  Scale,
  Layers3,
  Box,
  CheckCircle2,
  AlertTriangle,
  Factory,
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

const initialRawMaterials = [
  {
    id: 1,
    name: "Harina de trigo",
    code: "MAT-001",
    category: "Harinas",
    unit: "Kg",
    stock: 120,
    minStock: 50,
    cost: 3.8,
    supplier: "Distribuidora La Estrella",
    status: "Activo",
  },
  {
    id: 2,
    name: "Levadura",
    code: "MAT-002",
    category: "Fermentos",
    unit: "Kg",
    stock: 12,
    minStock: 20,
    cost: 18.5,
    supplier: "Insumos Panaderos SRL",
    status: "Activo",
  },
  {
    id: 3,
    name: "Azúcar",
    code: "MAT-003",
    category: "Endulzantes",
    unit: "Kg",
    stock: 40,
    minStock: 25,
    cost: 5.2,
    supplier: "Comercial Andina",
    status: "Activo",
  },
  {
    id: 4,
    name: "Manteca",
    code: "MAT-004",
    category: "Grasas",
    unit: "Kg",
    stock: 8,
    minStock: 15,
    cost: 14.9,
    supplier: "Comercial Andina",
    status: "Inactivo",
  },
];

const emptyForm = {
  name: "",
  code: "",
  category: "Harinas",
  unit: "Kg",
  stock: "",
  minStock: "",
  cost: "",
  supplier: "",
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

function CategoryBadge({ value }) {
  const variants = {
    Harinas: "warning",
    Fermentos: "info",
    Endulzantes: "violet",
    Grasas: "danger",
    Lacteos: "success",
    Otros: "neutral",
  };

  return (
    <Badge variant={variants[value] || "neutral"} icon={Layers3}>
      {value}
    </Badge>
  );
}

function StockBadge({ stock, minStock, unit }) {
  const low = Number(stock) <= Number(minStock);

  return (
    <Badge
      variant={low ? "danger" : "success"}
      icon={low ? TriangleAlert : Package}
    >
      {stock} {unit}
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

function RawMaterialsPage() {
  const [rawMaterials, setRawMaterials] = useState(initialRawMaterials);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRawMaterial, setEditingRawMaterial] = useState(null);
  const [rawMaterialToDelete, setRawMaterialToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredRawMaterials = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return rawMaterials;

    return rawMaterials.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.code.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        item.unit.toLowerCase().includes(term) ||
        item.supplier.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term)
    );
  }, [rawMaterials, search]);

  const stats = useMemo(() => {
    const total = rawMaterials.length;
    const active = rawMaterials.filter((i) => i.status === "Activo").length;
    const lowStock = rawMaterials.filter(
      (i) => Number(i.stock) <= Number(i.minStock)
    ).length;
    const harinas = rawMaterials.filter((i) => i.category === "Harinas").length;

    return { total, active, lowStock, harinas };
  }, [rawMaterials]);

  const openCreateModal = () => {
    setEditingRawMaterial(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingRawMaterial(item);
    setForm({
      name: item.name,
      code: item.code,
      category: item.category,
      unit: item.unit,
      stock: item.stock,
      minStock: item.minStock,
      cost: item.cost,
      supplier: item.supplier,
      status: item.status,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingRawMaterial(null);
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
    if (!form.supplier.trim()) newErrors.supplier = "El proveedor es obligatorio";

    if (form.stock === "" || Number(form.stock) < 0) {
      newErrors.stock = "El stock debe ser 0 o mayor";
    }

    if (form.minStock === "" || Number(form.minStock) < 0) {
      newErrors.minStock = "El stock mínimo debe ser 0 o mayor";
    }

    if (form.cost === "" || Number(form.cost) < 0) {
      newErrors.cost = "El costo debe ser 0 o mayor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    if (editingRawMaterial) {
      setRawMaterials((prev) =>
        prev.map((item) =>
          item.id === editingRawMaterial.id
            ? {
                ...item,
                name: form.name,
                code: form.code,
                category: form.category,
                unit: form.unit,
                stock: Number(form.stock),
                minStock: Number(form.minStock),
                cost: Number(form.cost),
                supplier: form.supplier,
                status: form.status,
              }
            : item
        )
      );
    } else {
      const newRawMaterial = {
        id: Date.now(),
        name: form.name,
        code: form.code,
        category: form.category,
        unit: form.unit,
        stock: Number(form.stock),
        minStock: Number(form.minStock),
        cost: Number(form.cost),
        supplier: form.supplier,
        status: form.status,
      };

      setRawMaterials((prev) => [newRawMaterial, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!rawMaterialToDelete) return;

    setRawMaterials((prev) =>
      prev.filter((item) => item.id !== rawMaterialToDelete.id)
    );
    setRawMaterialToDelete(null);
  };

  const columns = [
    {
      key: "name",
      label: "Materia prima",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-xs text-slate-500">{row.code}</p>
        </div>
      ),
    },
    {
      key: "category",
      label: "Categoría",
      render: (row) => <CategoryBadge value={row.category} />,
    },
    {
      key: "stock",
      label: "Stock actual",
      render: (row) => (
        <StockBadge stock={row.stock} minStock={row.minStock} unit={row.unit} />
      ),
    },
    {
      key: "minStock",
      label: "Stock mínimo",
      render: (row) => (
        <span className="text-slate-700">
          {row.minStock} {row.unit}
        </span>
      ),
    },
    {
      key: "cost",
      label: "Costo unitario",
      render: (row) => (
        <span className="font-medium text-slate-700">Bs {row.cost}</span>
      ),
    },
    {
      key: "supplier",
      label: "Proveedor",
      render: (row) => <span className="text-slate-700">{row.supplier}</span>,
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
            onClick={() => setRawMaterialToDelete(row)}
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
        title="Materia Prima"
        subtitle="Control de insumos e inventario base"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva materia prima
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total insumos"
          value={stats.total}
          subtitle="Materias primas registradas"
          icon={Box}
        />
        <StatCard
          title="Activos"
          value={stats.active}
          subtitle="Disponibles para producción"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Stock bajo"
          value={stats.lowStock}
          subtitle="Requieren reposición"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Harinas"
          value={stats.harinas}
          subtitle="Categoría principal"
          icon={Factory}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
      </div>

      <TableContainer
        title="Lista de materias primas"
        subtitle="Administra stock, categorías, costos y proveedores"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código, categoría..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredRawMaterials}
          emptyTitle="No hay materias primas registradas"
          emptyDescription="Cuando registres insumos, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingRawMaterial ? "Editar materia prima" : "Nueva materia prima"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Nombre"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ej. Harina de trigo"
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
                placeholder="Ej. MAT-001"
                required
              />
              <FormError error={errors.code} />
            </div>

            <div>
              <SelectField
                label="Categoría"
                name="category"
                value={form.category}
                onChange={handleChange}
                options={[
                  "Harinas",
                  "Fermentos",
                  "Endulzantes",
                  "Grasas",
                  "Lacteos",
                  "Otros",
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Unidad de medida"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                options={["Kg", "g", "L", "ml", "Unidad"]}
              />
            </div>

            <div>
              <InputField
                label="Stock actual"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Ej. 100"
                required
              />
              <FormError error={errors.stock} />
            </div>

            <div>
              <InputField
                label="Stock mínimo"
                name="minStock"
                type="number"
                value={form.minStock}
                onChange={handleChange}
                placeholder="Ej. 20"
                required
              />
              <FormError error={errors.minStock} />
            </div>

            <div>
              <InputField
                label="Costo unitario"
                name="cost"
                type="number"
                value={form.cost}
                onChange={handleChange}
                placeholder="Ej. 5.50"
                required
              />
              <FormError error={errors.cost} />
            </div>

            <div>
              <InputField
                label="Proveedor"
                name="supplier"
                value={form.supplier}
                onChange={handleChange}
                placeholder="Ej. Distribuidora La Estrella"
                required
              />
              <FormError error={errors.supplier} />
            </div>

            <div className="md:col-span-2">
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Activo", "Inactivo"]}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <Wheat size={18} />
              Información del insumo
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes controlar la materia prima usada en producción,
              registrar el stock disponible, definir stock mínimo y gestionar
              costos para un mejor control de inventario.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Layers3 size={16} className="text-[#1E3A5F]" />
                <span>Categorías</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Scale size={16} className="text-[#1E3A5F]" />
                <span>Unidades</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <TriangleAlert size={16} className="text-[#1E3A5F]" />
                <span>Alertas por stock</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingRawMaterial ? "Guardar cambios" : "Registrar materia prima"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!rawMaterialToDelete}
        onClose={() => setRawMaterialToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar materia prima"
        message={
          rawMaterialToDelete
            ? `¿Seguro que deseas eliminar ${rawMaterialToDelete.name}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default RawMaterialsPage;