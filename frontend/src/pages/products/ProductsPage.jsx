import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  RotateCcw,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Layers3,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import SearchInput from "../../components/common/SearchInput";
import TableContainer from "../../components/common/TableContainer";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/common/Badge";
import FormError from "../../components/common/FormError";
import RowActions from "../../components/common/RowActions";
import { useToast } from "../../context/ToastContext";

import {
  getProducts,
  getAllProducts,
  getInactiveProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
} from "../../services/productService";

const emptyForm = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  categoria: "",
  subcategoria: "",
  activo: true,
  codigo: "",
  unidadMedida: "",
  costoEstimado: "",
  stockMinimo: "",
  observaciones: "",
};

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
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-amber-400 dark:focus:ring-amber-500/10"
      />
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
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-amber-400 dark:focus:ring-amber-500/10"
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
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-amber-400 dark:focus:ring-amber-500/10"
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

function CategoryBadge({ value }) {
  const styles = {
    "Pan tradicional":
      "bg-amber-100 text-amber-800 border border-amber-200",
    "Pan especial":
      "bg-sky-100 text-sky-800 border border-sky-200",
    "Pan dulce":
      "bg-pink-100 text-pink-800 border border-pink-200",
    "Pan integral":
      "bg-emerald-100 text-emerald-800 border border-emerald-200",
    "Pan de molde":
      "bg-violet-100 text-violet-800 border border-violet-200",
    Galletas:
      "bg-orange-100 text-orange-800 border border-orange-200",
    Masas:
      "bg-cyan-100 text-cyan-800 border border-cyan-200",
    Otros:
      "bg-slate-100 text-slate-800 border border-slate-200",
  };

  const className =
    styles[value] || "bg-gray-100 text-gray-800 border border-gray-200";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {value || "Sin categoría"}
    </span>
  );
}

function SubcategoryBadge({ value }) {
  if (!value) {
    return <span className="text-sm text-slate-400">-</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
      <Layers3 size={12} />
      {value}
    </span>
  );
}

function formatMoney(value) {
  const number = Number(value ?? 0);
  return `Bs ${number.toFixed(2)}`;
}

function ProductsPage() {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("active");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadProductsByMode(viewMode);
  }, [viewMode]);

  const loadProductsByMode = async (mode) => {
    try {
      setLoading(true);

      let response;

      if (mode === "inactive") {
        response = await getInactiveProducts();
      } else if (mode === "all") {
        response = await getAllProducts();
      } else {
        response = await getProducts();
      }

      const data = response?.data ?? response ?? [];
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
      setProducts([]);
      showToast({
        type: "danger",
        title: "Error al cargar productos",
        message: "No se pudo obtener la información del backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return products;

    return products.filter((item) => {
      return (
        (item.nombre || "").toLowerCase().includes(term) ||
        (item.codigo || "").toLowerCase().includes(term) ||
        (item.categoria || "").toLowerCase().includes(term) ||
        (item.subcategoria || "").toLowerCase().includes(term) ||
        (item.unidadMedida || "").toLowerCase().includes(term) ||
        (item.descripcion || "").toLowerCase().includes(term) ||
        (item.observaciones || "").toLowerCase().includes(term) ||
        (item.activo ? "activo" : "inactivo").includes(term)
      );
    });
  }, [products, search]);

  const stats = useMemo(() => {
    const total = products.length;
    const activos = products.filter((p) => p.activo).length;
    const inactivos = products.filter((p) => !p.activo).length;
    const stockBajo = products.filter(
      (p) =>
        p.stockMinimo !== null &&
        p.stockMinimo !== undefined &&
        p.stockMinimo !== "" &&
        Number(p.stock) <= Number(p.stockMinimo)
    ).length;

    return { total, activos, inactivos, stockBajo };
  }, [products]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      nombre: product.nombre ?? "",
      descripcion: product.descripcion ?? "",
      precio: product.precio ?? "",
      stock: product.stock ?? "",
      categoria: product.categoria ?? "",
      subcategoria: product.subcategoria ?? "",
      activo: product.activo ?? true,
      codigo: product.codigo ?? "",
      unidadMedida: product.unidadMedida ?? "",
      costoEstimado: product.costoEstimado ?? "",
      stockMinimo: product.stockMinimo ?? "",
      observaciones: product.observaciones ?? "",
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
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

    if (!form.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }

    if (form.precio === "" || Number(form.precio) <= 0) {
      newErrors.precio = "El precio debe ser mayor a 0";
    }

    if (form.stock === "" || Number(form.stock) < 0) {
      newErrors.stock = "El stock no puede ser negativo";
    }

    if (form.costoEstimado !== "" && Number(form.costoEstimado) < 0) {
      newErrors.costoEstimado = "El costo estimado no puede ser negativo";
    }

    if (form.stockMinimo !== "" && Number(form.stockMinimo) < 0) {
      newErrors.stockMinimo = "El stock mínimo no puede ser negativo";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildPayload = () => ({
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim() || null,
    precio: Number(form.precio),
    stock: Number(form.stock),
    categoria: form.categoria.trim() || null,
    subcategoria: form.subcategoria.trim() || null,
    activo: Boolean(form.activo),
    codigo: form.codigo.trim() || null,
    unidadMedida: form.unidadMedida.trim() || null,
    costoEstimado:
      form.costoEstimado === "" ? null : Number(form.costoEstimado),
    stockMinimo: form.stockMinimo === "" ? null : Number(form.stockMinimo),
    observaciones: form.observaciones.trim() || null,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const payload = buildPayload();

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        showToast({
          type: "success",
          title: "Producto actualizado",
          message: "Los cambios se guardaron correctamente.",
        });
      } else {
        await createProduct(payload);
        showToast({
          type: "success",
          title: "Producto registrado",
          message: "El producto fue creado correctamente.",
        });
      }

      await loadProductsByMode(viewMode);
      closeFormModal();
    } catch (error) {
      console.error("Error al guardar producto:", error);
      showToast({
        type: "danger",
        title: editingProduct ? "Error al actualizar" : "Error al registrar",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "No se pudo guardar el producto. Revisa los datos.",
      });
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct(productToDelete.id, {
        motivoBaja: "Baja lógica desde frontend",
      });
      await loadProductsByMode(viewMode);
      showToast({
        type: "warning",
        title: "Producto dado de baja",
        message: "El producto fue desactivado correctamente.",
      });
    } catch (error) {
      console.error("Error al dar de baja producto:", error);
      showToast({
        type: "danger",
        title: "Error al dar de baja",
        message: "No se pudo dar de baja al producto.",
      });
    } finally {
      setProductToDelete(null);
    }
  };

  const handleRestore = async (id) => {
    try {
      await restoreProduct(id);
      await loadProductsByMode(viewMode);
      showToast({
        type: "success",
        title: "Producto reactivado",
        message: "El producto fue restaurado correctamente.",
      });
    } catch (error) {
      console.error("Error al restaurar producto:", error);
      showToast({
        type: "danger",
        title: "Error al reactivar",
        message: "No se pudo restaurar el producto.",
      });
    }
  };

  const columns = [
    {
      key: "producto",
      label: "Producto",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {row.nombre}
          </p>
          <p className="text-xs text-slate-500">
            Código: {row.codigo || "Sin código"}
          </p>
        </div>
      ),
    },
    {
      key: "categoria",
      label: "Categoría",
      render: (row) => <CategoryBadge value={row.categoria} />,
    },
    {
      key: "subcategoria",
      label: "Subcategoría",
      render: (row) => <SubcategoryBadge value={row.subcategoria} />,
    },
    {
      key: "precio",
      label: "Precio",
      render: (row) => formatMoney(row.precio),
    },
    {
      key: "costoEstimado",
      label: "Costo",
      render: (row) =>
        row.costoEstimado !== null && row.costoEstimado !== undefined
          ? formatMoney(row.costoEstimado)
          : "-",
    },
    {
      key: "stock",
      label: "Stock",
      render: (row) => {
        const bajo =
          row.stockMinimo !== null &&
          row.stockMinimo !== undefined &&
          row.stockMinimo !== "" &&
          Number(row.stock) <= Number(row.stockMinimo);

        return (
          <div className="flex items-center gap-2">
            <span>{row.stock}</span>
            {bajo && (
              <Badge variant="warning" icon={AlertTriangle}>
                Bajo
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "unidadMedida",
      label: "Unidad",
      render: (row) => row.unidadMedida || "-",
    },
    {
      key: "activo",
      label: "Estado",
      render: (row) =>
        row.activo ? (
          <Badge variant="success" icon={CheckCircle2}>
            Activo
          </Badge>
        ) : (
          <Badge variant="danger" icon={XCircle}>
            Inactivo
          </Badge>
        ),
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          {!row.activo ? (
            <button
              onClick={() => handleRestore(row.id)}
              className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
              title="Restaurar"
            >
              <RotateCcw size={16} />
            </button>
          ) : (
            <RowActions
              onEdit={() => openEditModal(row)}
              onDelete={() => setProductToDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Productos"
        subtitle="Gestión de productos de la panadería"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nuevo producto
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total productos"
          value={stats.total}
          subtitle="Productos en la vista actual"
          icon={Package}
        />
        <StatCard
          title="Activos"
          value={stats.activos}
          subtitle="Disponibles"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivos"
          value={stats.inactivos}
          subtitle="Dados de baja lógica"
          icon={XCircle}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Stock bajo"
          value={stats.stockBajo}
          subtitle="Requieren atención"
          icon={AlertTriangle}
          iconClassName="bg-yellow-100 text-yellow-700"
          valueClassName="text-yellow-700"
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
        title="Lista de productos"
        subtitle="Control de catálogo, stock y estado"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código, categoría, subcategoría o estado..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredProducts}
          loading={loading}
          emptyTitle="No hay productos registrados"
          emptyDescription="Cuando registres productos aparecerán aquí."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingProduct ? "Editar producto" : "Nuevo producto"}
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
                placeholder="Ej. Pan Marraqueta"
                required
              />
              <FormError error={errors.nombre} />
            </div>

            <InputField
              label="Código"
              name="codigo"
              value={form.codigo}
              onChange={handleChange}
              placeholder="Ej. PROD-001"
            />

            <div>
              <InputField
                label="Precio"
                name="precio"
                type="number"
                step="0.01"
                value={form.precio}
                onChange={handleChange}
                placeholder="Ej. 1.50"
                required
              />
              <FormError error={errors.precio} />
            </div>

            <div>
              <InputField
                label="Stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Ej. 100"
                required
              />
              <FormError error={errors.stock} />
            </div>

            <InputField
              label="Categoría"
              name="categoria"
              value={form.categoria}
              onChange={handleChange}
              placeholder="Ej. Pan tradicional"
            />

            <InputField
              label="Subcategoría"
              name="subcategoria"
              value={form.subcategoria}
              onChange={handleChange}
              placeholder="Ej. Integral, Dulce, Especial"
            />

            <InputField
              label="Unidad de medida"
              name="unidadMedida"
              value={form.unidadMedida}
              onChange={handleChange}
              placeholder="Ej. unidad, kg, bolsa"
            />

            <div>
              <InputField
                label="Costo estimado"
                name="costoEstimado"
                type="number"
                step="0.01"
                value={form.costoEstimado}
                onChange={handleChange}
                placeholder="Ej. 0.90"
              />
              <FormError error={errors.costoEstimado} />
            </div>

            <div>
              <InputField
                label="Stock mínimo"
                name="stockMinimo"
                type="number"
                value={form.stockMinimo}
                onChange={handleChange}
                placeholder="Ej. 20"
              />
              <FormError error={errors.stockMinimo} />
            </div>

            <div className="md:col-span-2">
              <TextareaField
                label="Descripción"
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Descripción del producto"
              />
            </div>

            <div className="md:col-span-2">
              <TextareaField
                label="Observaciones"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                placeholder="Notas internas del producto"
              />
            </div>

            <div className="md:col-span-2">
              <SelectField
                label="Estado"
                name="activo"
                value={form.activo}
                onChange={handleChange}
                options={[
                  { label: "Activo", value: true },
                  { label: "Inactivo", value: false },
                ]}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" type="button" onClick={closeFormModal}>
              Cancelar
            </Button>
            <Button type="submit">
              {editingProduct ? "Guardar cambios" : "Registrar producto"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja producto"
        message={
          productToDelete
            ? `¿Seguro que deseas dar de baja a ${productToDelete.nombre}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default ProductsPage;