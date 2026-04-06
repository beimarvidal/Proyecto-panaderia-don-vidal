import { useEffect, useMemo, useState } from "react";
import {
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
  RotateCcw,
  CalendarDays,
  FileText,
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

import { getProducts } from "../../services/productService";
import { getRecetasActivas } from "../../services/recetaService";
import {
  getProducciones,
  createProduccion,
  deleteProduccion,
  restoreProduccion,
} from "../../services/produccionService";

const emptyForm = {
  productoId: "",
  recetaId: "",
  fechaProduccion: "",
  cantidadProducida: "",
  numeroLote: "",
  observaciones: "",
};

function StatusBadge({ value }) {
  const variants = {
    Completada: "success",
    Inactiva: "danger",
    Pendiente: "warning",
    Cancelada: "danger",
    "En proceso": "info",
  };

  const icons = {
    Completada: CircleCheck,
    Inactiva: CircleX,
    Pendiente: TriangleAlert,
    Cancelada: CircleX,
    "En proceso": Factory,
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

function QuantityBadge({ value, unit = "Unidades", variant = "info" }) {
  return (
    <Badge variant={variant} icon={Boxes}>
      {Number(value || 0)} {unit}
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
  step,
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
        step={step}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder = "Seleccione una opción",
  required = false,
  disabled = false,
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:disabled:bg-slate-800"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function formatShortDate(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleDateString("es-BO");
  } catch {
    return value;
  }
}

function normalizeProduccion(item) {
  return {
    id: item.id,
    batchCode:
      item.numeroLote && String(item.numeroLote).trim() !== ""
        ? item.numeroLote
        : `PROD-${String(item.id).padStart(4, "0")}`,
    fechaProduccion: item.fechaProduccion || "",
    recipeName: item.nombreReceta || "Sin receta",
    productName: item.nombreProducto || "Sin producto",
    cantidadProducida: Number(item.cantidadProducida || 0),
    unit: "Unidades",
    status: item.activo ? "Completada" : "Inactiva",
    observaciones: item.observaciones || "",
    activo: item.activo,
    backend: item,
  };
}

function ProductionPage() {
  const [production, setProduction] = useState([]);
  const [products, setProducts] = useState([]);
  const [recetas, setRecetas] = useState([]);

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [productionToDelete, setProductionToDelete] = useState(null);
  const [productionToRestore, setProductionToRestore] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [tableError, setTableError] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setTableError("");

      const [productsData, recetasData, produccionesData] = await Promise.all([
        getProducts(),
        getRecetasActivas(),
        getProducciones(),
      ]);

      setProducts(Array.isArray(productsData) ? productsData : []);
      setRecetas(Array.isArray(recetasData) ? recetasData : []);
      setProduction(
        Array.isArray(produccionesData)
          ? produccionesData.map(normalizeProduccion)
          : []
      );
    } catch (error) {
      console.error(error);
      setTableError("No se pudieron cargar los datos de producción.");
    } finally {
      setLoading(false);
    }
  };

  const loadProducciones = async () => {
    try {
      const data = await getProducciones();
      setProduction(Array.isArray(data) ? data.map(normalizeProduccion) : []);
    } catch (error) {
      console.error(error);
      setTableError("No se pudo actualizar la lista de producción.");
    }
  };

  const recipeOptions = useMemo(() => {
    const selectedProductId = Number(form.productoId);

    return recetas
      .filter((receta) => {
        const productoId =
          receta.productoId ??
          receta.idProducto ??
          receta.productId ??
          receta.producto?.id;

        return Number(productoId) === selectedProductId;
      })
      .map((receta) => ({
        value: receta.id,
        label: receta.nombre || receta.nombreReceta || `Receta ${receta.id}`,
      }));
  }, [recetas, form.productoId]);

  const productOptions = useMemo(() => {
    return products.map((product) => ({
      value: product.id,
      label: product.nombre,
    }));
  }, [products]);

  const filteredProduction = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return production;

    return production.filter(
      (item) =>
        item.batchCode.toLowerCase().includes(term) ||
        item.fechaProduccion.toLowerCase().includes(term) ||
        item.recipeName.toLowerCase().includes(term) ||
        item.productName.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.observaciones.toLowerCase().includes(term)
    );
  }, [production, search]);

  const stats = useMemo(() => {
    const total = production.length;
    const activas = production.filter((p) => p.activo).length;
    const inactivas = production.filter((p) => !p.activo).length;
    const totalProduced = production.reduce(
      (acc, item) => acc + Number(item.cantidadProducida || 0),
      0
    );

    return { total, activas, inactivas, totalProduced };
  }, [production]);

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

    setForm((prev) => {
      if (name === "productoId") {
        return {
          ...prev,
          productoId: value,
          recetaId: "",
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.productoId) newErrors.productoId = "El producto es obligatorio";
    if (!form.recetaId) newErrors.recetaId = "La receta es obligatoria";
    if (!form.fechaProduccion.trim()) {
      newErrors.fechaProduccion = "La fecha es obligatoria";
    }

    if (
      form.cantidadProducida === "" ||
      Number(form.cantidadProducida) <= 0 ||
      Number.isNaN(Number(form.cantidadProducida))
    ) {
      newErrors.cantidadProducida =
        "La cantidad producida debe ser mayor a 0";
    }

    if (
      form.numeroLote &&
      form.numeroLote.trim().length > 50
    ) {
      newErrors.numeroLote = "El número de lote no debe exceder 50 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitting(true);

      await createProduccion({
        productoId: Number(form.productoId),
        recetaId: Number(form.recetaId),
        cantidadProducida: Number(form.cantidadProducida),
        fechaProduccion: form.fechaProduccion,
        numeroLote: form.numeroLote?.trim() || null,
        observaciones: form.observaciones?.trim() || null,
      });

      await loadProducciones();
      closeFormModal();
    } catch (error) {
      console.error(error);
      setErrors((prev) => ({
        ...prev,
        general:
          error?.response?.data?.message ||
          error?.message ||
          "No se pudo registrar la producción",
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!productionToDelete) return;

    try {
      await deleteProduccion(productionToDelete.id, {
        motivoBaja: "Baja lógica desde frontend",
      });
      await loadProducciones();
      setProductionToDelete(null);
    } catch (error) {
      console.error(error);
      setTableError("No se pudo dar de baja la producción.");
    }
  };

  const handleRestore = async () => {
    if (!productionToRestore) return;

    try {
      await restoreProduccion(productionToRestore.id);
      await loadProducciones();
      setProductionToRestore(null);
    } catch (error) {
      console.error(error);
      setTableError("No se pudo restaurar la producción.");
    }
  };

  const columns = [
    {
      key: "batchCode",
      label: "Lote",
      render: (row) => (
        <div>
          <p className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
            <Hash size={14} className="text-slate-400" />
            {row.batchCode}
          </p>
          <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CalendarDays size={12} className="text-slate-400" />
            {formatShortDate(row.fechaProduccion)}
          </p>
        </div>
      ),
    },
    {
      key: "recipeName",
      label: "Receta / Producto",
      render: (row) => (
        <div>
          <p className="font-medium text-slate-800 dark:text-slate-100">
            {row.recipeName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {row.productName}
          </p>
        </div>
      ),
    },
    {
      key: "cantidadProducida",
      label: "Producido",
      render: (row) => (
        <QuantityBadge
          value={row.cantidadProducida}
          unit={row.unit}
          variant="success"
        />
      ),
    },
    {
      key: "observaciones",
      label: "Observaciones",
      render: (row) => (
        <div className="max-w-[260px]">
          <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
            {row.observaciones || "Sin observaciones"}
          </p>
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
          {row.activo ? (
            <button
              onClick={() => setProductionToDelete(row)}
              className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
              title="Dar de baja"
              type="button"
            >
              <Trash2 size={16} />
            </button>
          ) : (
            <button
              onClick={() => setProductionToRestore(row)}
              className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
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
        title="Producción"
        subtitle="Control real de producción diaria conectado con backend"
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
          title="Activas"
          value={stats.activas}
          subtitle="Producción vigente"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivas"
          value={stats.inactivas}
          subtitle="Baja lógica"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Total producido"
          value={stats.totalProduced}
          subtitle="Cantidad registrada"
          icon={TimerReset}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de producción"
        subtitle="Administra producción registrada, bajas lógicas y restauraciones"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por lote, receta o producto..."
          />
        }
      >
        {tableError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {tableError}
          </div>
        ) : null}

        <Table
          columns={columns}
          data={filteredProduction}
          loading={loading}
          emptyTitle="No hay producciones registradas"
          emptyDescription="Cuando registres producción real desde el formulario, aparecerá aquí."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title="Nueva producción"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Producto"
                name="productoId"
                value={form.productoId}
                onChange={handleChange}
                options={productOptions}
                placeholder="Seleccione un producto"
                required
              />
              <FormError error={errors.productoId} />
            </div>

            <div>
              <SelectField
                label="Receta"
                name="recetaId"
                value={form.recetaId}
                onChange={handleChange}
                options={recipeOptions}
                placeholder="Seleccione una receta"
                required
                disabled={!form.productoId}
              />
              <FormError error={errors.recetaId} />
            </div>

            <div>
              <InputField
                label="Fecha de producción"
                name="fechaProduccion"
                type="date"
                value={form.fechaProduccion}
                onChange={handleChange}
                required
              />
              <FormError error={errors.fechaProduccion} />
            </div>

            <div>
              <InputField
                label="Cantidad producida"
                name="cantidadProducida"
                type="number"
                value={form.cantidadProducida}
                onChange={handleChange}
                placeholder="Ej. 500"
                required
                min="0.01"
                step="0.01"
              />
              <FormError error={errors.cantidadProducida} />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Número de lote"
                name="numeroLote"
                value={form.numeroLote}
                onChange={handleChange}
                placeholder="Ej. LOTE-2026-001"
              />
              <FormError error={errors.numeroLote} />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Observaciones"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                placeholder="Describe incidencias, resultados o notas..."
              />
            </div>
          </div>

          {errors.general ? <FormError error={errors.general} /> : null}

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F] dark:text-[#D4A017]">
              <Factory size={18} />
              Información de producción
            </div>
            <p className="mt-2 leading-6">
              Esta versión registra producción real en backend usando el
              producto, la receta, la cantidad producida, la fecha, el número
              de lote y las observaciones.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 dark:bg-slate-800">
                <Package size={16} className="text-[#1E3A5F] dark:text-[#D4A017]" />
                <span>Producto real</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 dark:bg-slate-800">
                <Boxes size={16} className="text-[#1E3A5F] dark:text-[#D4A017]" />
                <span>Cantidad real</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 dark:bg-slate-800">
                <Hash size={16} className="text-[#1E3A5F] dark:text-[#D4A017]" />
                <span>Lote</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 dark:bg-slate-800">
                <FileText size={16} className="text-[#1E3A5F] dark:text-[#D4A017]" />
                <span>Persistencia real</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Guardando..." : "Registrar producción"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!productionToDelete}
        onClose={() => setProductionToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja producción"
        message={
          productionToDelete
            ? `¿Seguro que deseas dar de baja la producción ${productionToDelete.batchCode}?`
            : ""
        }
      />

      <ConfirmDialog
        isOpen={!!productionToRestore}
        onClose={() => setProductionToRestore(null)}
        onConfirm={handleRestore}
        title="Restaurar producción"
        message={
          productionToRestore
            ? `¿Seguro que deseas restaurar la producción ${productionToRestore.batchCode}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default ProductionPage;