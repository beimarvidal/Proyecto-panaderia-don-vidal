import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Search,
  BookOpen,
  Package,
  Layers3,
  Clock3,
  ChefHat,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Badge from "../../components/common/Badge";
import TableContainer from "../../components/common/TableContainer";
import FormError from "../../components/common/FormError";
import TextAreaField from "../../components/common/TextAreaField";

import {
  getRecetasActivas,
  getRecetasAll,
  getRecetasInactivas,
  createReceta,
  updateReceta,
  deleteReceta,
  restoreReceta,
} from "../../services/recetaService";

import { getProducts } from "../../services/productService";
import { getMateriasPrimasActivas } from "../../services/rawMaterialService";

const emptyForm = {
  productoId: "",
  nombre: "",
  descripcion: "",
  rendimientoEstimado: "",
  tiempoPreparacionMin: "",
  tiempoHorneadoMin: "",
  detalles: [{ materiaPrimaId: "", cantidadRequerida: "", unidadMedida: "" }],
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
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  required = false,
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <select
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      >
        {options.map((option) => (
          <option key={option.value ?? option.id} value={option.value ?? option.id}>
            {option.label ?? option.nombre}
          </option>
        ))}
      </select>
    </div>
  );
}

function StatusBadge({ activo }) {
  return (
    <Badge variant={activo ? "success" : "danger"}>
      {activo ? "Activa" : "Inactiva"}
    </Badge>
  );
}

function formatMinutes(value) {
  if (value === null || value === undefined || value === "") return "-";
  return `${value} min`;
}

function RecipesPage() {
  const [recetas, setRecetas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [materiasPrimas, setMateriasPrimas] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("activas");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingReceta, setEditingReceta] = useState(null);

  const [recetaToDelete, setRecetaToDelete] = useState(null);
  const [recetaToRestore, setRecetaToRestore] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCatalogos();
  }, []);

  useEffect(() => {
    loadRecetas();
  }, [tab]);

  const loadCatalogos = async () => {
    try {
      const [productosData, materiasData] = await Promise.all([
        getProducts(),
        getMateriasPrimasActivas(),
      ]);

      setProductos(Array.isArray(productosData) ? productosData : []);
      setMateriasPrimas(Array.isArray(materiasData) ? materiasData : []);
    } catch (err) {
      setError(err.message || "Error al cargar catálogos");
    }
  };

  const loadRecetas = async () => {
    try {
      setLoading(true);
      setError("");

      let data = [];

      if (tab === "activas") {
        data = await getRecetasActivas();
      } else if (tab === "inactivas") {
        data = await getRecetasInactivas();
      } else {
        data = await getRecetasAll();
      }

      setRecetas(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Error al cargar recetas");
    } finally {
      setLoading(false);
    }
  };

  const filteredRecetas = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return recetas;

    return recetas.filter((r) => {
      const detallesTexto = (r.detalles || [])
        .map(
          (d) =>
            `${d.nombreMateriaPrima || ""} ${d.codigoMateriaPrima || ""} ${
              d.unidadMedida || ""
            }`
        )
        .join(" ")
        .toLowerCase();

      return (
        (r.nombre || "").toLowerCase().includes(term) ||
        (r.nombreProducto || "").toLowerCase().includes(term) ||
        (r.descripcion || "").toLowerCase().includes(term) ||
        String(r.tiempoPreparacionMin || "").includes(term) ||
        String(r.tiempoHorneadoMin || "").includes(term) ||
        detallesTexto.includes(term)
      );
    });
  }, [recetas, search]);

  const stats = useMemo(() => {
    const total = recetas.length;
    const activas = recetas.filter((r) => r.activo).length;
    const inactivas = recetas.filter((r) => !r.activo).length;
    const totalIngredientes = recetas.reduce(
      (acc, r) => acc + (r.detalles?.length || 0),
      0
    );

    return { total, activas, inactivas, totalIngredientes };
  }, [recetas]);

  const resetForm = () => {
    setForm(emptyForm);
    setErrors({});
    setEditingReceta(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditModal = (receta) => {
    setEditingReceta(receta);
    setErrors({});
    setForm({
      productoId: receta.productoId?.toString() || "",
      nombre: receta.nombre || "",
      descripcion: receta.descripcion || "",
      rendimientoEstimado: receta.rendimientoEstimado?.toString() || "",
      tiempoPreparacionMin: receta.tiempoPreparacionMin?.toString() || "",
      tiempoHorneadoMin: receta.tiempoHorneadoMin?.toString() || "",
      detalles:
        receta.detalles?.length > 0
          ? receta.detalles.map((d) => ({
              materiaPrimaId: d.materiaPrimaId?.toString() || "",
              cantidadRequerida: d.cantidadRequerida?.toString() || "",
              unidadMedida: d.unidadMedida || "",
            }))
          : [{ materiaPrimaId: "", cantidadRequerida: "", unidadMedida: "" }],
    });
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    resetForm();
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addDetalle = () => {
    setForm((prev) => ({
      ...prev,
      detalles: [
        ...prev.detalles,
        { materiaPrimaId: "", cantidadRequerida: "", unidadMedida: "" },
      ],
    }));
  };

  const removeDetalle = (index) => {
    if (form.detalles.length === 1) return;

    const nuevosDetalles = [...form.detalles];
    nuevosDetalles.splice(index, 1);

    setForm((prev) => ({
      ...prev,
      detalles: nuevosDetalles,
    }));
  };

  const handleDetalleChange = (index, field, value) => {
    const nuevosDetalles = [...form.detalles];
    nuevosDetalles[index] = {
      ...nuevosDetalles[index],
      [field]: value,
    };

    if (field === "materiaPrimaId") {
      const materiaSeleccionada = materiasPrimas.find(
        (m) => String(m.id) === String(value)
      );

      if (materiaSeleccionada && !nuevosDetalles[index].unidadMedida) {
        nuevosDetalles[index].unidadMedida =
          materiaSeleccionada.unidadMedida || "";
      }
    }

    setForm((prev) => ({
      ...prev,
      detalles: nuevosDetalles,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.productoId) {
      newErrors.productoId = "Debes seleccionar un producto";
    }

    if (!form.nombre.trim()) {
      newErrors.nombre = "El nombre de la receta es obligatorio";
    }

    if (!form.rendimientoEstimado || Number(form.rendimientoEstimado) <= 0) {
      newErrors.rendimientoEstimado =
        "El rendimiento estimado debe ser mayor a 0";
    }

    if (
      form.tiempoPreparacionMin !== "" &&
      Number(form.tiempoPreparacionMin) < 0
    ) {
      newErrors.tiempoPreparacionMin =
        "El tiempo de preparación no puede ser negativo";
    }

    if (
      form.tiempoHorneadoMin !== "" &&
      Number(form.tiempoHorneadoMin) < 0
    ) {
      newErrors.tiempoHorneadoMin =
        "El tiempo de horneado no puede ser negativo";
    }

    if (!form.detalles.length) {
      newErrors.detalles = "Debes agregar al menos un ingrediente";
    }

    const ids = [];

    form.detalles.forEach((detalle, index) => {
      if (!detalle.materiaPrimaId) {
        newErrors[`materiaPrimaId_${index}`] =
          "Selecciona una materia prima";
      }

      if (
        detalle.cantidadRequerida === "" ||
        Number(detalle.cantidadRequerida) <= 0
      ) {
        newErrors[`cantidadRequerida_${index}`] =
          "La cantidad debe ser mayor a 0";
      }

      if ((detalle.unidadMedida || "").trim().length > 30) {
        newErrors[`unidadMedida_${index}`] =
          "La unidad de medida no debe exceder 30 caracteres";
      }

      if (detalle.materiaPrimaId) {
        if (ids.includes(detalle.materiaPrimaId)) {
          newErrors[`materiaPrimaId_${index}`] =
            "No repitas la misma materia prima";
        }
        ids.push(detalle.materiaPrimaId);
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const buildPayload = () => {
    return {
      productoId: Number(form.productoId),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion?.trim() || null,
      rendimientoEstimado: Number(form.rendimientoEstimado),
      tiempoPreparacionMin:
        form.tiempoPreparacionMin === ""
          ? null
          : Number(form.tiempoPreparacionMin),
      tiempoHorneadoMin:
        form.tiempoHorneadoMin === ""
          ? null
          : Number(form.tiempoHorneadoMin),
      detalles: form.detalles.map((detalle) => ({
        materiaPrimaId: Number(detalle.materiaPrimaId),
        cantidadRequerida: Number(detalle.cantidadRequerida),
        unidadMedida: detalle.unidadMedida?.trim() || null,
      })),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoadingSave(true);
      setError("");

      const payload = buildPayload();

      if (editingReceta) {
        await updateReceta(editingReceta.id, payload);
      } else {
        await createReceta(payload);
      }

      await loadRecetas();
      closeFormModal();
    } catch (err) {
      setError(err.message || "No se pudo guardar la receta");
    } finally {
      setLoadingSave(false);
    }
  };

  const handleDelete = async () => {
    if (!recetaToDelete) return;

    try {
      await deleteReceta(recetaToDelete.id, {
        motivoBaja: "Baja lógica desde frontend",
      });
      setRecetaToDelete(null);
      await loadRecetas();
    } catch (err) {
      setError(err.message || "No se pudo dar de baja la receta");
    }
  };

  const handleRestore = async () => {
    if (!recetaToRestore) return;

    try {
      await restoreReceta(recetaToRestore.id);
      setRecetaToRestore(null);
      await loadRecetas();
    } catch (err) {
      setError(err.message || "No se pudo restaurar la receta");
    }
  };

  const columns = [
    {
      key: "nombre",
      label: "Receta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-white">
            {row.nombre}
          </p>
          <p className="text-xs text-slate-500">
            {row.descripcion || "Sin descripción"}
          </p>
        </div>
      ),
    },
    {
      key: "nombreProducto",
      label: "Producto",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Package size={16} className="text-[#1E3A5F]" />
          <span>{row.nombreProducto}</span>
        </div>
      ),
    },
    {
      key: "rendimientoEstimado",
      label: "Rendimiento",
      render: (row) => (
        <span className="font-medium text-slate-700 dark:text-slate-200">
          {row.rendimientoEstimado}
        </span>
      ),
    },
    {
      key: "tiempos",
      label: "Tiempos",
      render: (row) => (
        <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <ChefHat size={14} className="text-slate-400" />
            <span>Prep: {formatMinutes(row.tiempoPreparacionMin)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock3 size={14} className="text-slate-400" />
            <span>Horneado: {formatMinutes(row.tiempoHorneadoMin)}</span>
          </div>
        </div>
      ),
    },
    {
      key: "detalles",
      label: "Ingredientes",
      render: (row) => (
        <div className="space-y-1">
          {row.detalles?.length ? (
            row.detalles.slice(0, 3).map((detalle) => (
              <div
                key={
                  detalle.id ||
                  `${detalle.materiaPrimaId}-${detalle.cantidadRequerida}`
                }
                className="text-xs text-slate-600 dark:text-slate-300"
              >
                • {detalle.nombreMateriaPrima} ({detalle.cantidadRequerida}{" "}
                {detalle.unidadMedida || ""})
              </div>
            ))
          ) : (
            <span className="text-xs text-slate-400">Sin detalles</span>
          )}

          {row.detalles?.length > 3 && (
            <span className="text-xs font-semibold text-[#1E3A5F]">
              +{row.detalles.length - 3} más
            </span>
          )}
        </div>
      ),
    },
    {
      key: "activo",
      label: "Estado",
      render: (row) => <StatusBadge activo={row.activo} />,
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.activo ? (
            <>
              <button
                onClick={() => openEditModal(row)}
                className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
                title="Editar"
                type="button"
              >
                <Pencil size={16} />
              </button>

              <button
                onClick={() => setRecetaToDelete(row)}
                className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
                title="Dar de baja"
                type="button"
              >
                <Trash2 size={16} />
              </button>
            </>
          ) : (
            <button
              onClick={() => setRecetaToRestore(row)}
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
        title="Recetas"
        subtitle="Gestión profesional de fórmulas de producción"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva receta
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
          <p className="text-sm text-slate-500">Total</p>
          <p className="mt-2 text-3xl font-bold text-[#1E3A5F]">{stats.total}</p>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
          <p className="text-sm text-slate-500">Activas</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {stats.activas}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
          <p className="text-sm text-slate-500">Inactivas</p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {stats.inactivas}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
          <p className="text-sm text-slate-500">Ingredientes registrados</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {stats.totalIngredientes}
          </p>
        </div>
      </div>

      <TableContainer
        title="Listado de recetas"
        subtitle="Consulta, busca, crea, edita, da de baja y restaura recetas"
        actions={
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setTab("activas")}
                className={`px-4 py-2 text-sm font-semibold ${
                  tab === "activas"
                    ? "bg-[#1E3A5F] text-white"
                    : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                Activas
              </button>
              <button
                onClick={() => setTab("inactivas")}
                className={`px-4 py-2 text-sm font-semibold ${
                  tab === "inactivas"
                    ? "bg-[#1E3A5F] text-white"
                    : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                Inactivas
              </button>
              <button
                onClick={() => setTab("all")}
                className={`px-4 py-2 text-sm font-semibold ${
                  tab === "all"
                    ? "bg-[#1E3A5F] text-white"
                    : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                Todas
              </button>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-900">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                placeholder="Buscar receta, producto o ingrediente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 bg-transparent text-sm outline-none dark:text-white"
              />
            </div>
          </div>
        }
      >
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-10 text-center text-slate-500">
            Cargando recetas...
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredRecetas}
            emptyTitle="No hay recetas registradas"
            emptyDescription="Cuando registres recetas, aparecerán en esta tabla."
          />
        )}
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingReceta ? "Editar receta" : "Nueva receta"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Producto"
                value={form.productoId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, productoId: e.target.value }))
                }
                required
                options={[
                  { value: "", label: "Seleccione un producto" },
                  ...productos.map((p) => ({
                    value: p.id,
                    label: `${p.nombre}${p.codigo ? ` - ${p.codigo}` : ""}`,
                  })),
                ]}
              />
              <FormError error={errors.productoId} />
            </div>

            <div>
              <InputField
                label="Nombre de la receta"
                name="nombre"
                value={form.nombre}
                onChange={handleFormChange}
                placeholder="Ej. Receta Pan Marraqueta"
                required
              />
              <FormError error={errors.nombre} />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Descripción"
                name="descripcion"
                value={form.descripcion}
                onChange={handleFormChange}
                placeholder="Describe la receta, proceso base o notas importantes..."
              />
            </div>

            <div>
              <InputField
                label="Rendimiento estimado"
                name="rendimientoEstimado"
                type="number"
                value={form.rendimientoEstimado}
                onChange={handleFormChange}
                placeholder="Ej. 100"
                required
                min="0.01"
                step="0.01"
              />
              <FormError error={errors.rendimientoEstimado} />
            </div>

            <div>
              <InputField
                label="Tiempo de preparación (min)"
                name="tiempoPreparacionMin"
                type="number"
                value={form.tiempoPreparacionMin}
                onChange={handleFormChange}
                placeholder="Ej. 20"
                min="0"
              />
              <FormError error={errors.tiempoPreparacionMin} />
            </div>

            <div>
              <InputField
                label="Tiempo de horneado (min)"
                name="tiempoHorneadoMin"
                type="number"
                value={form.tiempoHorneadoMin}
                onChange={handleFormChange}
                placeholder="Ej. 15"
                min="0"
              />
              <FormError error={errors.tiempoHorneadoMin} />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers3 size={18} className="text-[#1E3A5F]" />
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  Ingredientes de la receta
                </h3>
              </div>

              <Button type="button" onClick={addDetalle} className="gap-2">
                <Plus size={16} />
                Agregar ingrediente
              </Button>
            </div>

            <FormError error={errors.detalles} />

            <div className="space-y-4">
              {form.detalles.map((detalle, index) => (
                <div
                  key={index}
                  className="grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-[1.4fr_1fr_1fr_auto] dark:border-slate-700"
                >
                  <div>
                    <SelectField
                      label={`Materia prima #${index + 1}`}
                      value={detalle.materiaPrimaId}
                      onChange={(e) =>
                        handleDetalleChange(
                          index,
                          "materiaPrimaId",
                          e.target.value
                        )
                      }
                      required
                      options={[
                        { value: "", label: "Seleccione una materia prima" },
                        ...materiasPrimas.map((m) => ({
                          value: m.id,
                          label: `${m.nombre} (${m.unidadMedida})`,
                        })),
                      ]}
                    />
                    <FormError error={errors[`materiaPrimaId_${index}`]} />
                  </div>

                  <div>
                    <InputField
                      label="Cantidad requerida"
                      value={detalle.cantidadRequerida}
                      onChange={(e) =>
                        handleDetalleChange(
                          index,
                          "cantidadRequerida",
                          e.target.value
                        )
                      }
                      type="number"
                      placeholder="Ej. 25"
                      required
                      min="0.01"
                      step="0.01"
                    />
                    <FormError error={errors[`cantidadRequerida_${index}`]} />
                  </div>

                  <div>
                    <InputField
                      label="Unidad de medida"
                      value={detalle.unidadMedida}
                      onChange={(e) =>
                        handleDetalleChange(index, "unidadMedida", e.target.value)
                      }
                      placeholder="Ej. kg, gr, lt, unidad"
                    />
                    <FormError error={errors[`unidadMedida_${index}`]} />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeDetalle(index)}
                      className="rounded-2xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-200"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#F8F5F0] p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <BookOpen size={18} />
              Información de la receta
            </div>
            <p className="mt-2 leading-6">
              Esta receta quedará relacionada con un producto y con sus materias
              primas. Luego podrás usarla para producción, costos, consumo de
              inventario y proyecciones.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit" disabled={loadingSave}>
              {loadingSave
                ? "Guardando..."
                : editingReceta
                ? "Guardar cambios"
                : "Registrar receta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!recetaToDelete}
        onClose={() => setRecetaToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja receta"
        message={
          recetaToDelete
            ? `¿Seguro que deseas dar de baja la receta "${recetaToDelete.nombre}"?`
            : ""
        }
      />

      <ConfirmDialog
        isOpen={!!recetaToRestore}
        onClose={() => setRecetaToRestore(null)}
        onConfirm={handleRestore}
        title="Restaurar receta"
        message={
          recetaToRestore
            ? `¿Seguro que deseas restaurar la receta "${recetaToRestore.nombre}"?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default RecipesPage;