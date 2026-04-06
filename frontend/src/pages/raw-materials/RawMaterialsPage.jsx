import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Plus,
  Wheat,
  TriangleAlert,
  CircleCheck,
  CircleX,
  Package,
  Scale,
  Box,
  CheckCircle2,
  AlertTriangle,
  Factory,
  RotateCcw,
  Truck,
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
  getMateriasPrimas,
  getMateriasPrimasActivas,
  getMateriasPrimasInactivas,
  createMateriaPrima,
  updateMateriaPrima,
  deleteMateriaPrima,
  restoreMateriaPrima,
} from "../../services/rawMaterialService";

import { getProveedoresActivos } from "../../services/proveedorService";

const emptyForm = {
  nombre: "",
  codigo: "",
  descripcion: "",
  unidadMedida: "Kg",
  precioUnitario: "",
  stockMinimo: "",
  proveedorId: "",
  activo: true,
};

function StatusBadge({ value }) {
  const active = value === true || value === "Activo";

  return (
    <Badge
      variant={active ? "success" : "danger"}
      icon={active ? CircleCheck : CircleX}
    >
      {active ? "Activo" : "Inactivo"}
    </Badge>
  );
}

function StockBadge({ minStock, unit }) {
  const low = Number(minStock) <= 0;

  return (
    <Badge
      variant={low ? "danger" : "success"}
      icon={low ? TriangleAlert : Package}
    >
      Min: {minStock} {unit}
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
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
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
        {options.map((option) => {
          const optionValue =
            typeof option === "object" ? option.value : option;
          const optionLabel =
            typeof option === "object" ? option.label : option;

          return (
            <option key={String(optionValue)} value={optionValue}>
              {optionLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}

function RawMaterialsPage() {
  const { showToast } = useToast();

  const [rawMaterials, setRawMaterials] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("active");

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRawMaterial, setEditingRawMaterial] = useState(null);
  const [rawMaterialToDelete, setRawMaterialToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadRawMaterialsByMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const data = await getProveedoresActivos();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar proveedores",
        message: "No se pudieron obtener los proveedores activos.",
      });
    }
  };

  const loadRawMaterialsByMode = async (mode) => {
    try {
      setLoading(true);

      let data = [];

      if (mode === "inactive") {
        data = await getMateriasPrimasInactivas();
      } else if (mode === "all") {
        data = await getMateriasPrimas();
      } else {
        data = await getMateriasPrimasActivas();
      }

      setRawMaterials(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar materias primas",
        message: "No se pudo obtener la información del backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredRawMaterials = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return rawMaterials;

    return rawMaterials.filter((item) => {
      return (
        (item.nombre || "").toLowerCase().includes(term) ||
        (item.codigo || "").toLowerCase().includes(term) ||
        (item.descripcion || "").toLowerCase().includes(term) ||
        (item.unidadMedida || "").toLowerCase().includes(term) ||
        (item.proveedorNombre || "").toLowerCase().includes(term) ||
        (item.activo ? "activo" : "inactivo").includes(term)
      );
    });
  }, [rawMaterials, search]);

  const stats = useMemo(() => {
    const total = rawMaterials.length;
    const active = rawMaterials.filter((i) => i.activo).length;
    const inactive = rawMaterials.filter((i) => !i.activo).length;
    const withSupplier = rawMaterials.filter((i) => i.proveedorId != null).length;

    return { total, active, inactive, withSupplier };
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
      nombre: item.nombre || "",
      codigo: item.codigo || "",
      descripcion: item.descripcion || "",
      unidadMedida: item.unidadMedida || "Kg",
      precioUnitario: item.precioUnitario ?? "",
      stockMinimo: item.stockMinimo ?? "",
      proveedorId: item.proveedorId ?? "",
      activo: item.activo ?? true,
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
      [name]: name === "activo" ? value === "true" : value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (!form.codigo.trim()) newErrors.codigo = "El código es obligatorio";
    if (!form.unidadMedida.trim()) {
      newErrors.unidadMedida = "La unidad de medida es obligatoria";
    }
    if (form.precioUnitario === "" || Number(form.precioUnitario) < 0) {
      newErrors.precioUnitario = "El precio unitario debe ser 0 o mayor";
    }
    if (form.stockMinimo === "" || Number(form.stockMinimo) < 0) {
      newErrors.stockMinimo = "El stock mínimo debe ser 0 o mayor";
    }
    if (!form.proveedorId) {
      newErrors.proveedorId = "El proveedor es obligatorio";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      unidadMedida: form.unidadMedida.trim(),
      precioUnitario: Number(form.precioUnitario),
      stockMinimo: Number(form.stockMinimo),
      proveedorId: Number(form.proveedorId),
      activo: form.activo,
    };

    try {
      if (editingRawMaterial) {
        await updateMateriaPrima(editingRawMaterial.id, payload);

        showToast({
          type: "success",
          title: "Materia prima actualizada",
          message: "Los cambios se guardaron correctamente.",
        });
      } else {
        await createMateriaPrima(payload);

        showToast({
          type: "success",
          title: "Materia prima registrada",
          message: "La materia prima fue creada correctamente.",
        });
      }

      await loadRawMaterialsByMode(viewMode);
      closeFormModal();
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: editingRawMaterial ? "Error al actualizar" : "Error al registrar",
        message: error?.message || "Verifica los datos y la conexión con el backend.",
      });
    }
  };

  const handleDelete = async () => {
    if (!rawMaterialToDelete) return;

    try {
      await deleteMateriaPrima(rawMaterialToDelete.id, "Baja desde frontend");
      await loadRawMaterialsByMode(viewMode);

      showToast({
        type: "warning",
        title: "Materia prima dada de baja",
        message: "La materia prima fue desactivada correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al dar de baja",
        message: "No se pudo dar de baja la materia prima.",
      });
    } finally {
      setRawMaterialToDelete(null);
    }
  };

  const handleRestore = async (item) => {
    try {
      await restoreMateriaPrima(item.id);
      await loadRawMaterialsByMode(viewMode);

      showToast({
        type: "success",
        title: "Materia prima reactivada",
        message: "La materia prima fue restaurada correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al restaurar",
        message: "No se pudo restaurar la materia prima.",
      });
    }
  };

  const columns = [
    {
      key: "nombre",
      label: "Materia prima",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.nombre}</p>
          <p className="text-xs text-slate-500">{row.codigo}</p>
        </div>
      ),
    },
    {
      key: "descripcion",
      label: "Descripción",
      render: (row) => (
        <span className="text-slate-700">{row.descripcion || "-"}</span>
      ),
    },
    {
      key: "unidadMedida",
      label: "Unidad",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <Scale size={15} className="text-slate-400" />
          <span>{row.unidadMedida}</span>
        </div>
      ),
    },
    {
      key: "stockMinimo",
      label: "Stock mínimo",
      render: (row) => (
        <StockBadge minStock={row.stockMinimo} unit={row.unidadMedida} />
      ),
    },
    {
      key: "precioUnitario",
      label: "Precio unitario",
      render: (row) => (
        <span className="font-medium text-slate-700">
          Bs {row.precioUnitario}
        </span>
      ),
    },
    {
      key: "proveedorNombre",
      label: "Proveedor",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <Truck size={15} className="text-slate-400" />
          <span>{row.proveedorNombre || "-"}</span>
        </div>
      ),
    },
    {
      key: "activo",
      label: "Estado",
      render: (row) => <StatusBadge value={row.activo} />,
    },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          {!row.activo ? (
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
              onDelete={() => setRawMaterialToDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Materia Prima"
        subtitle="Control de insumos y relación con proveedores"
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
          subtitle="Materias primas en la vista actual"
          icon={Box}
        />
        <StatCard
          title="Activos"
          value={stats.active}
          subtitle="Disponibles para uso"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivos"
          value={stats.inactive}
          subtitle="Dados de baja lógica"
          icon={AlertTriangle}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Con proveedor"
          value={stats.withSupplier}
          subtitle="Relacionados correctamente"
          icon={Factory}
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
        title="Lista de materias primas"
        subtitle="Administra insumos, costos, stock mínimo y proveedor asignado"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código, proveedor..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredRawMaterials}
          loading={loading}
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
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej. Harina de trigo"
                required
              />
              <FormError error={errors.nombre} />
            </div>

            <div>
              <InputField
                label="Código"
                name="codigo"
                value={form.codigo}
                onChange={handleChange}
                placeholder="Ej. MAT-001"
                required
              />
              <FormError error={errors.codigo} />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Descripción"
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Ej. Harina para panificación"
              />
              <FormError error={errors.descripcion} />
            </div>

            <div>
              <SelectField
                label="Unidad de medida"
                name="unidadMedida"
                value={form.unidadMedida}
                onChange={handleChange}
                options={["Kg", "g", "L", "ml", "Unidad"]}
              />
              <FormError error={errors.unidadMedida} />
            </div>

            <div>
              <SelectField
                label="Proveedor"
                name="proveedorId"
                value={String(form.proveedorId)}
                onChange={handleChange}
                options={[
                  { value: "", label: "Seleccionar proveedor" },
                  ...suppliers.map((supplier) => ({
                    value: supplier.id,
                    label: supplier.nombre,
                  })),
                ]}
              />
              <FormError error={errors.proveedorId} />
            </div>

            <div>
              <InputField
                label="Precio unitario"
                name="precioUnitario"
                type="number"
                min="0"
                value={form.precioUnitario}
                onChange={handleChange}
                placeholder="Ej. 3.80"
                required
              />
              <FormError error={errors.precioUnitario} />
            </div>

            <div>
              <InputField
                label="Stock mínimo"
                name="stockMinimo"
                type="number"
                min="0"
                value={form.stockMinimo}
                onChange={handleChange}
                placeholder="Ej. 50"
                required
              />
              <FormError error={errors.stockMinimo} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="activo"
                value={String(form.activo)}
                onChange={handleChange}
                options={[
                  { value: "true", label: "Activo" },
                  { value: "false", label: "Inactivo" },
                ]}
              />
              <FormError error={errors.activo} />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <Wheat size={18} />
              Información del insumo
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes controlar la materia prima usada en producción,
              definir stock mínimo, costos unitarios y asignar el proveedor
              responsable de cada insumo.
            </p>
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
        title="Dar de baja materia prima"
        message={
          rawMaterialToDelete
            ? `¿Seguro que deseas dar de baja a ${rawMaterialToDelete.nombre}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default RawMaterialsPage;