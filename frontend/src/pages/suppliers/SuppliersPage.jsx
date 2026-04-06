import { useEffect, useMemo, useState } from "react";
import {
  Truck,
  Phone,
  Mail,
  MapPin,
  CircleCheck,
  CircleX,
  Building2,
  Users,
  UserCheck,
  UserX,
  FileText,
  Plus,
  RotateCcw,
  CreditCard,
  Star,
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
  getProveedores,
  getProveedoresActivos,
  getProveedoresInactivos,
  createProveedor,
  updateProveedor,
  deleteProveedor,
  restoreProveedor,
} from "../../services/proveedorService";

const emptyForm = {
  nombre: "",
  contacto: "",
  nit: "",
  telefono: "",
  correo: "",
  direccion: "",
  categoria: "",
  ciudad: "",
  observaciones: "",
  plazoEntregaDias: "",
  calificacion: 3,
  condicionPago: "",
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

function CategoryBadge({ value }) {
  const styles = {
    Harinas:
      "bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    Levaduras:
      "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    Azúcar:
      "bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
    Grasas:
      "bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    "Lácteos":
      "bg-cyan-100 text-cyan-800 border border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30",
    Huevos:
      "bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30",
    Mejorantes:
      "bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    Rellenos:
      "bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30",
    Envases:
      "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
    Limpieza:
      "bg-red-100 text-red-800 border border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
    Otros:
      "bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-500/15 dark:text-gray-300 dark:border-gray-500/30",
  };

  const className =
    styles[value] ||
    "bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-500/15 dark:text-gray-300 dark:border-gray-500/30";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {value || "Sin categoría"}
    </span>
  );
}

function PaymentBadge({ value }) {
  const styles = {
    Contado:
      "bg-emerald-100 text-emerald-800 border border-emerald-200",
    Crédito: "bg-sky-100 text-sky-800 border border-sky-200",
    "15 días": "bg-amber-100 text-amber-800 border border-amber-200",
    "30 días": "bg-violet-100 text-violet-800 border border-violet-200",
  };

  const className =
    styles[value] || "bg-slate-100 text-slate-800 border border-slate-200";

  return value ? (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      <CreditCard size={12} />
      {value}
    </span>
  ) : (
    <span className="text-slate-400">-</span>
  );
}

function StarRating({ value = 0, onChange, readonly = false }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((starValue) => {
        const active = starValue <= value;

        if (readonly) {
          return (
            <Star
              key={starValue}
              size={16}
              className={active ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}
            />
          );
        }

        return (
          <button
            key={starValue}
            type="button"
            onClick={() => onChange(starValue)}
            className="transition hover:scale-110"
          >
            <Star
              size={18}
              className={active ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}
            />
          </button>
        );
      })}
    </div>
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

function SuppliersPage() {
  const { showToast } = useToast();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("active");

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierToDelete, setSupplierToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadSuppliersByMode(viewMode);
  }, [viewMode]);

  const loadSuppliersByMode = async (mode) => {
    try {
      setLoading(true);

      let suppliersData = [];

      if (mode === "inactive") {
        suppliersData = await getProveedoresInactivos();
      } else if (mode === "all") {
        suppliersData = await getProveedores();
      } else {
        suppliersData = await getProveedoresActivos();
      }

      setSuppliers(Array.isArray(suppliersData) ? suppliersData : []);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar proveedores",
        message: "No se pudo obtener la información del backend.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredSuppliers = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return suppliers;

    return suppliers.filter((supplier) => {
      return (
        (supplier.nombre || "").toLowerCase().includes(term) ||
        (supplier.contacto || "").toLowerCase().includes(term) ||
        (supplier.nit || "").toLowerCase().includes(term) ||
        (supplier.telefono || "").toLowerCase().includes(term) ||
        (supplier.correo || "").toLowerCase().includes(term) ||
        (supplier.direccion || "").toLowerCase().includes(term) ||
        (supplier.ciudad || "").toLowerCase().includes(term) ||
        (supplier.categoria || "").toLowerCase().includes(term) ||
        (supplier.condicionPago || "").toLowerCase().includes(term) ||
        (supplier.observaciones || "").toLowerCase().includes(term) ||
        String(supplier.calificacion || "").includes(term) ||
        (supplier.activo ? "activo" : "inactivo").includes(term)
      );
    });
  }, [suppliers, search]);

  const stats = useMemo(() => {
    const total = suppliers.length;
    const active = suppliers.filter((s) => s.activo).length;
    const inactive = suppliers.filter((s) => !s.activo).length;
    const conNit = suppliers.filter(
      (s) => s.nit && String(s.nit).trim() !== ""
    ).length;

    return { total, active, inactive, conNit };
  }, [suppliers]);

  const openCreateModal = () => {
    setEditingSupplier(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (supplier) => {
    setEditingSupplier(supplier);
    setForm({
      nombre: supplier.nombre || "",
      contacto: supplier.contacto || "",
      nit: supplier.nit || "",
      telefono: supplier.telefono || "",
      correo: supplier.correo || "",
      direccion: supplier.direccion || "",
      categoria: supplier.categoria || "",
      ciudad: supplier.ciudad || "",
      observaciones: supplier.observaciones || "",
      plazoEntregaDias: supplier.plazoEntregaDias ?? "",
      calificacion: supplier.calificacion ?? 3,
      condicionPago: supplier.condicionPago || "",
      activo: supplier.activo ?? true,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingSupplier(null);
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
      newErrors.nombre = "El nombre del proveedor es obligatorio";
    }

    if (form.correo.trim() && !/\S+@\S+\.\S+/.test(form.correo)) {
      newErrors.correo = "Correo no válido";
    }

    if (form.plazoEntregaDias !== "" && Number(form.plazoEntregaDias) < 0) {
      newErrors.plazoEntregaDias = "El plazo no puede ser negativo";
    }

    if (form.calificacion < 1 || form.calificacion > 5) {
      newErrors.calificacion = "La calificación debe estar entre 1 y 5";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      nombre: form.nombre.trim(),
      contacto: form.contacto.trim() || null,
      nit: form.nit.trim() || null,
      telefono: form.telefono.trim() || null,
      correo: form.correo.trim() || null,
      direccion: form.direccion.trim() || null,
      categoria: form.categoria.trim() || null,
      ciudad: form.ciudad.trim() || null,
      observaciones: form.observaciones.trim() || null,
      plazoEntregaDias:
        form.plazoEntregaDias === "" ? null : Number(form.plazoEntregaDias),
      calificacion: Number(form.calificacion),
      condicionPago: form.condicionPago || null,
      activo: form.activo,
    };

    try {
      if (editingSupplier) {
        await updateProveedor(editingSupplier.id, payload);

        showToast({
          type: "success",
          title: "Proveedor actualizado",
          message: "Los cambios se guardaron correctamente.",
        });
      } else {
        await createProveedor(payload);

        showToast({
          type: "success",
          title: "Proveedor registrado",
          message: "El proveedor fue creado correctamente.",
        });
      }

      await loadSuppliersByMode(viewMode);
      closeFormModal();
    } catch (error) {
      console.error(error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Verifica los datos y la conexión con el backend.";

      showToast({
        type: "danger",
        title: editingSupplier ? "Error al actualizar" : "Error al registrar",
        message: backendMessage,
      });
    }
  };

  const handleDelete = async () => {
    if (!supplierToDelete) return;

    try {
      await deleteProveedor(supplierToDelete.id, {
        motivoBaja: "Baja desde frontend",
      });

      await loadSuppliersByMode(viewMode);

      showToast({
        type: "warning",
        title: "Proveedor dado de baja",
        message: "El proveedor fue desactivado correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al dar de baja",
        message: "No se pudo dar de baja al proveedor.",
      });
    } finally {
      setSupplierToDelete(null);
    }
  };

  const handleRestore = async (supplier) => {
    try {
      await restoreProveedor(supplier.id);
      await loadSuppliersByMode(viewMode);

      showToast({
        type: "success",
        title: "Proveedor reactivado",
        message: "El proveedor fue restaurado correctamente.",
      });
    } catch (error) {
      console.error(error);

      showToast({
        type: "danger",
        title: "Error al reactivar",
        message: "No se pudo reactivar al proveedor.",
      });
    }
  };

  const columns = [
    {
      key: "nombre",
      label: "Proveedor",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {row.nombre}
          </p>
          <p className="text-xs text-slate-500">
            {row.contacto || "Sin contacto"}
          </p>
        </div>
      ),
    },
    {
      key: "nit",
      label: "NIT",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Building2 size={15} className="text-slate-400" />
          <span>{row.nit || "-"}</span>
        </div>
      ),
    },
    {
      key: "contacto",
      label: "Contacto",
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Phone size={15} className="text-slate-400" />
            <span>{row.telefono || "-"}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Mail size={15} className="text-slate-400" />
            <span>{row.correo || "-"}</span>
          </div>
        </div>
      ),
    },
    {
      key: "direccion",
      label: "Dirección",
      render: (row) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <MapPin size={15} className="text-slate-400" />
            <span className="max-w-[220px] truncate">{row.direccion || "-"}</span>
          </div>
          <div className="text-xs text-slate-500">{row.ciudad || "-"}</div>
        </div>
      ),
    },
    {
      key: "categoria",
      label: "Categoría",
      render: (row) => <CategoryBadge value={row.categoria} />,
    },
    {
      key: "calificacion",
      label: "Calificación",
      render: (row) => <StarRating value={row.calificacion || 0} readonly />,
    },
    {
      key: "condicionPago",
      label: "Pago",
      render: (row) => <PaymentBadge value={row.condicionPago} />,
    },
    {
      key: "plazoEntregaDias",
      label: "Plazo",
      render: (row) => (
        <span className="text-slate-700 dark:text-slate-200">
          {row.plazoEntregaDias != null ? `${row.plazoEntregaDias} día(s)` : "-"}
        </span>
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
              onDelete={() => setSupplierToDelete(row)}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Proveedores"
        subtitle="Gestión de proveedores e insumos"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nuevo proveedor
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total proveedores"
          value={stats.total}
          subtitle="Proveedores en la vista actual"
          icon={Users}
        />
        <StatCard
          title="Activos"
          value={stats.active}
          subtitle="Disponibles para compras"
          icon={UserCheck}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Inactivos"
          value={stats.inactive}
          subtitle="Dados de baja lógica"
          icon={UserX}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
        <StatCard
          title="Con NIT"
          value={stats.conNit}
          subtitle="Proveedores identificados"
          icon={FileText}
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
        title="Lista de proveedores"
        subtitle="Administra proveedores, contacto comercial y estado de actividad"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por proveedor, contacto, NIT, correo, pago..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredSuppliers}
          loading={loading}
          emptyTitle="No hay proveedores registrados"
          emptyDescription="Cuando registres proveedores, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingSupplier ? "Editar proveedor" : "Nuevo proveedor"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Nombre del proveedor"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Ej. Molino Andino S.A."
                required
              />
              <FormError error={errors.nombre} />
            </div>

            <div>
              <InputField
                label="Nombre de contacto"
                name="contacto"
                value={form.contacto}
                onChange={handleChange}
                placeholder="Ej. Roberto Arce"
              />
              <FormError error={errors.contacto} />
            </div>

            <div>
              <InputField
                label="NIT"
                name="nit"
                value={form.nit}
                onChange={handleChange}
                placeholder="Ej. 1020345021"
              />
              <FormError error={errors.nit} />
            </div>

            <div>
              <InputField
                label="Teléfono"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                placeholder="Ej. 71234567"
              />
              <FormError error={errors.telefono} />
            </div>

            <div>
              <InputField
                label="Correo electrónico"
                name="correo"
                type="email"
                value={form.correo}
                onChange={handleChange}
                placeholder="Ej. ventas@proveedor.com"
              />
              <FormError error={errors.correo} />
            </div>

            <div>
              <InputField
                label="Ciudad"
                name="ciudad"
                value={form.ciudad}
                onChange={handleChange}
                placeholder="Ej. El Alto"
              />
              <FormError error={errors.ciudad} />
            </div>

            <div className="md:col-span-2">
              <InputField
                label="Dirección"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
                placeholder="Ej. Av. Juan Pablo II, Km 5"
              />
              <FormError error={errors.direccion} />
            </div>

            <div>
              <SelectField
                label="Categoría"
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                options={[
                  { value: "", label: "Seleccionar categoría" },
                  { value: "Harinas", label: "Harinas" },
                  { value: "Levaduras", label: "Levaduras" },
                  { value: "Azúcar", label: "Azúcar" },
                  { value: "Grasas", label: "Grasas" },
                  { value: "Lácteos", label: "Lácteos" },
                  { value: "Huevos", label: "Huevos" },
                  { value: "Mejorantes", label: "Mejorantes" },
                  { value: "Rellenos", label: "Rellenos" },
                  { value: "Envases", label: "Envases" },
                  { value: "Limpieza", label: "Limpieza" },
                  { value: "Otros", label: "Otros" },
                ]}
              />
              <FormError error={errors.categoria} />
            </div>

            <div>
              <InputField
                label="Plazo de entrega (días)"
                name="plazoEntregaDias"
                type="number"
                min="0"
                value={form.plazoEntregaDias}
                onChange={handleChange}
                placeholder="Ej. 2"
              />
              <FormError error={errors.plazoEntregaDias} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Calificación
              </label>
              <StarRating
                value={Number(form.calificacion)}
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, calificacion: value }))
                }
              />
              <FormError error={errors.calificacion} />
            </div>

            <div>
              <SelectField
                label="Condición de pago"
                name="condicionPago"
                value={form.condicionPago}
                onChange={handleChange}
                options={[
                  { value: "", label: "Seleccionar..." },
                  { value: "Contado", label: "Contado" },
                  { value: "Crédito", label: "Crédito" },
                  { value: "15 días", label: "15 días" },
                  { value: "30 días", label: "30 días" },
                ]}
              />
              <FormError error={errors.condicionPago} />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Observaciones
              </label>
              <textarea
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                rows={4}
                placeholder="Observaciones del proveedor"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <FormError error={errors.observaciones} />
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

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F] dark:text-slate-100">
              <Truck size={18} />
              Información del proveedor
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar proveedores del sistema, clasificar sus
              insumos, evaluar su desempeño y controlar sus condiciones de pago.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingSupplier ? "Guardar cambios" : "Registrar proveedor"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!supplierToDelete}
        onClose={() => setSupplierToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja proveedor"
        message={
          supplierToDelete
            ? `¿Seguro que deseas dar de baja a ${supplierToDelete.nombre}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default SuppliersPage;