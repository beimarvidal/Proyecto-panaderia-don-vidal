import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  ShoppingCart,
  CalendarDays,
  BadgeDollarSign,
  CheckCircle2,
  AlertTriangle,
  ClipboardList,
  CircleDollarSign,
  Trash2,
  RotateCcw,
  RefreshCcw,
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

import {
  getCompras,
  getComprasInactivas,
  createCompra,
  deleteCompra,
  restoreCompra,
  changeCompraStatus,
} from "../../services/purchaseService";

import { getProveedoresActivos } from "../../services/proveedorService";

import { getMateriasPrimasActivas } from "../../services/rawMaterialService";
const emptyForm = {
  proveedorId: "",
  fechaCompra: "",
  estado: "pendiente",
  observaciones: "",
  detalles: [
    {
      materiaPrimaId: "",
      cantidad: "",
      precioUnitario: "",
    },
  ],
};

function StatusBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const variants = {
    pendiente: "warning",
    recibido: "success",
    cancelado: "danger",
  };

  const labels = {
    pendiente: "Pendiente",
    recibido: "Recibido",
    cancelado: "Cancelado",
  };

  return (
    <Badge variant={variants[normalized] || "neutral"}>
      {labels[normalized] || value || "Sin estado"}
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
  disabled = false,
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
        disabled={disabled}
        min={min}
        step={step}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
        disabled={disabled}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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

function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  rows = 4,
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
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      />
    </div>
  );
}

function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [inactivePurchases, setInactivePurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [rawMaterials, setRawMaterials] = useState([]);

  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("active");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [purchaseToRestore, setPurchaseToRestore] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");

  const supplierOptions = useMemo(() => {
    return suppliers.map((supplier) => ({
      value: String(supplier.id),
      label:
        supplier.razonSocial ||
        supplier.nombre ||
        supplier.nombreProveedor ||
        `Proveedor #${supplier.id}`,
    }));
  }, [suppliers]);

  const rawMaterialOptions = useMemo(() => {
    return rawMaterials.map((item) => ({
      value: String(item.id),
      label: item.codigo ? `${item.nombre} - ${item.codigo}` : item.nombre,
    }));
  }, [rawMaterials]);

  const loadData = async () => {
    try {
      setLoading(true);
      setPageError("");

      const [
        comprasActivas,
        comprasInactivas,
        proveedoresActivos,
        materiasPrimasActivas,
      ] = await Promise.all([
        getCompras(),
        getComprasInactivas(),
        getProveedoresActivos(),
        getMateriasPrimasActivas(),
      ]);

      setPurchases(Array.isArray(comprasActivas) ? comprasActivas : []);
      setInactivePurchases(
        Array.isArray(comprasInactivas) ? comprasInactivas : []
      );
      setSuppliers(
        Array.isArray(proveedoresActivos) ? proveedoresActivos : []
      );
      setRawMaterials(
        Array.isArray(materiasPrimasActivas) ? materiasPrimasActivas : []
      );
    } catch (error) {
      console.error(error);
      setPageError(error.message || "No se pudo cargar la información");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const dataSource = tab === "active" ? purchases : inactivePurchases;

  const filteredPurchases = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return dataSource;

    return dataSource.filter((item) => {
      const proveedor = item.nombreProveedor?.toLowerCase() || "";
      const fecha = item.fechaCompra?.toLowerCase() || "";
      const estado = item.estado?.toLowerCase() || "";
      const observaciones = item.observaciones?.toLowerCase() || "";
      const total = String(item.total || "").toLowerCase();

      return (
        proveedor.includes(term) ||
        fecha.includes(term) ||
        estado.includes(term) ||
        observaciones.includes(term) ||
        total.includes(term)
      );
    });
  }, [dataSource, search]);

  const stats = useMemo(() => {
    const totalCompras = purchases.length;
    const recibidas = purchases.filter((p) => p.estado === "recibido").length;
    const pendientes = purchases.filter((p) => p.estado === "pendiente").length;
    const montoTotal = purchases.reduce(
      (acc, item) => acc + Number(item.total || 0),
      0
    );

    return {
      totalCompras,
      recibidas,
      pendientes,
      montoTotal,
    };
  }, [purchases]);

  const formTotal = useMemo(() => {
    return form.detalles.reduce((acc, detalle) => {
      const cantidad = Number(detalle.cantidad || 0);
      const precio = Number(detalle.precioUnitario || 0);
      return acc + cantidad * precio;
    }, 0);
  }, [form.detalles]);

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

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDetailChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      detalles: prev.detalles.map((detalle, i) =>
        i === index ? { ...detalle, [field]: value } : detalle
      ),
    }));
  };

  const addDetail = () => {
    setForm((prev) => ({
      ...prev,
      detalles: [
        ...prev.detalles,
        {
          materiaPrimaId: "",
          cantidad: "",
          precioUnitario: "",
        },
      ],
    }));
  };

  const removeDetail = (index) => {
    setForm((prev) => ({
      ...prev,
      detalles: prev.detalles.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.proveedorId) {
      newErrors.proveedorId = "El proveedor es obligatorio";
    }

    if (!form.fechaCompra) {
      newErrors.fechaCompra = "La fecha de compra es obligatoria";
    }

    if (!form.estado) {
      newErrors.estado = "El estado es obligatorio";
    }

    if (!form.detalles.length) {
      newErrors.detalles = "Debes agregar al menos un detalle";
    }

    form.detalles.forEach((detalle, index) => {
      if (!detalle.materiaPrimaId) {
        newErrors[`materiaPrimaId_${index}`] =
          "La materia prima es obligatoria";
      }

      if (
        detalle.cantidad === "" ||
        Number(detalle.cantidad) <= 0 ||
        Number.isNaN(Number(detalle.cantidad))
      ) {
        newErrors[`cantidad_${index}`] = "La cantidad debe ser mayor a 0";
      }

      if (
        detalle.precioUnitario === "" ||
        Number(detalle.precioUnitario) < 0 ||
        Number.isNaN(Number(detalle.precioUnitario))
      ) {
        newErrors[`precioUnitario_${index}`] =
          "El precio unitario no puede ser negativo";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetAndReload = async () => {
    closeFormModal();
    setPurchaseToDelete(null);
    setPurchaseToRestore(null);
    await loadData();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        proveedorId: Number(form.proveedorId),
        fechaCompra: form.fechaCompra,
        estado: form.estado,
        observaciones: form.observaciones?.trim() || null,
        detalles: form.detalles.map((detalle) => ({
          materiaPrimaId: Number(detalle.materiaPrimaId),
          cantidad: Number(detalle.cantidad),
          precioUnitario: Number(detalle.precioUnitario),
        })),
      };

      await createCompra(payload);
      await resetAndReload();
    } catch (error) {
      console.error(error);
      setErrors((prev) => ({
        ...prev,
        general: error.message || "No se pudo registrar la compra",
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!purchaseToDelete) return;

    try {
      setLoading(true);
      await deleteCompra(
        purchaseToDelete.id,
        "Baja lógica manual desde frontend"
      );
      await resetAndReload();
    } catch (error) {
      console.error(error);
      setPageError(error.message || "No se pudo dar de baja la compra");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!purchaseToRestore) return;

    try {
      setLoading(true);
      await restoreCompra(purchaseToRestore.id);
      await resetAndReload();
    } catch (error) {
      console.error(error);
      setPageError(error.message || "No se pudo restaurar la compra");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, estado) => {
    try {
      setLoading(true);
      await changeCompraStatus(id, estado);
      await loadData();
    } catch (error) {
      console.error(error);
      setPageError(
        error.message || "No se pudo actualizar el estado de la compra"
      );
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "nombreProveedor",
      label: "Proveedor",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {row.nombreProveedor}
          </p>
          <p className="text-xs text-slate-500">Compra #{row.id}</p>
        </div>
      ),
    },
    {
      key: "fechaCompra",
      label: "Fecha",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{row.fechaCompra}</span>
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <BadgeDollarSign size={15} className="text-[#1E3A5F]" />
          <span className="font-semibold">
            Bs {Number(row.total || 0).toFixed(2)}
          </span>
        </div>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (row) => <StatusBadge value={row.estado} />,
    },
    {
      key: "detalles",
      label: "Detalles",
      render: (row) => (
        <div className="text-sm text-slate-600 dark:text-slate-300">
          {row.detalles?.length || 0} item(s)
        </div>
      ),
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) =>
        tab === "active" ? (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleStatusChange(row.id, "pendiente")}
              className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-medium text-amber-700 transition hover:bg-amber-200"
            >
              Pendiente
            </button>
            <button
              onClick={() => handleStatusChange(row.id, "recibido")}
              className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-200"
            >
              Recibido
            </button>
            <button
              onClick={() => handleStatusChange(row.id, "cancelado")}
              className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-300"
            >
              Cancelado
            </button>
            <button
              onClick={() => setPurchaseToDelete(row)}
              className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
              title="Dar de baja"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setPurchaseToRestore(row)}
            className="rounded-xl bg-blue-100 p-2 text-blue-700 transition hover:bg-blue-200"
            title="Restaurar"
          >
            <RotateCcw size={16} />
          </button>
        ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Compras"
        subtitle="Gestión de compras conectada al backend"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadData} className="gap-2">
              <RefreshCcw size={18} />
              Recargar
            </Button>
            <Button onClick={openCreateModal} className="gap-2">
              <Plus size={18} />
              Nueva compra
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total compras"
          value={stats.totalCompras}
          subtitle="Compras activas"
          icon={ClipboardList}
        />
        <StatCard
          title="Recibidas"
          value={stats.recibidas}
          subtitle="Compras completadas"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Pendientes"
          value={stats.pendientes}
          subtitle="Requieren seguimiento"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Monto total"
          value={`Bs ${stats.montoTotal.toFixed(2)}`}
          subtitle="Importe acumulado"
          icon={CircleDollarSign}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      {pageError ? (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {pageError}
        </div>
      ) : null}

      <TableContainer
        title="Lista de compras"
        subtitle="Administra compras activas e inactivas"
        actions={
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                onClick={() => setTab("active")}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${tab === "active"
                    ? "bg-white text-[#1E3A5F] shadow dark:bg-slate-700 dark:text-white"
                    : "text-slate-600 dark:text-slate-300"
                  }`}
              >
                Activas
              </button>
              <button
                onClick={() => setTab("inactive")}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${tab === "inactive"
                    ? "bg-white text-[#1E3A5F] shadow dark:bg-slate-700 dark:text-white"
                    : "text-slate-600 dark:text-slate-300"
                  }`}
              >
                Inactivas
              </button>
            </div>

            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por proveedor, fecha, estado o total..."
            />
          </div>
        }
      >
        <Table
          columns={columns}
          data={filteredPurchases}
          loading={loading}
          emptyTitle={
            tab === "active"
              ? "No hay compras activas"
              : "No hay compras inactivas"
          }
          emptyDescription={
            tab === "active"
              ? "Cuando registres compras aparecerán aquí."
              : "Las compras dadas de baja aparecerán aquí."
          }
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title="Nueva compra"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Proveedor"
                name="proveedorId"
                value={form.proveedorId}
                onChange={handleChange}
                options={supplierOptions}
                placeholder="Seleccione un proveedor"
              />
              <FormError error={errors.proveedorId} />
            </div>

            <div>
              <InputField
                label="Fecha de compra"
                name="fechaCompra"
                type="date"
                value={form.fechaCompra}
                onChange={handleChange}
                required
              />
              <FormError error={errors.fechaCompra} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="estado"
                value={form.estado}
                onChange={handleChange}
                options={[
                  { value: "pendiente", label: "Pendiente" },
                  { value: "recibido", label: "Recibido" },
                  { value: "cancelado", label: "Cancelado" },
                ]}
                placeholder="Seleccione un estado"
              />
              <FormError error={errors.estado} />
            </div>

            <div>
              <InputField
                label="Total estimado"
                name="totalVista"
                value={`Bs ${formTotal.toFixed(2)}`}
                disabled
              />
            </div>

            <div className="md:col-span-2">
              <TextAreaField
                label="Observaciones"
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                placeholder="Escribe una observación opcional"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E3A5F] dark:text-white">
                Detalles de compra
              </h3>
              <Button type="button" onClick={addDetail} className="gap-2">
                <Plus size={16} />
                Agregar detalle
              </Button>
            </div>

            <FormError error={errors.detalles} />

            <div className="space-y-4">
              {form.detalles.map((detalle, index) => {
                const subtotal =
                  Number(detalle.cantidad || 0) *
                  Number(detalle.precioUnitario || 0);

                return (
                  <div
                    key={index}
                    className="grid gap-4 rounded-2xl bg-[#F8F5F0] p-4 md:grid-cols-4 dark:bg-slate-800"
                  >
                    <div className="md:col-span-2">
                      <SelectField
                        label="Materia prima"
                        value={detalle.materiaPrimaId}
                        onChange={(e) =>
                          handleDetailChange(
                            index,
                            "materiaPrimaId",
                            e.target.value
                          )
                        }
                        options={rawMaterialOptions}
                        placeholder="Seleccione una materia prima"
                      />
                      <FormError error={errors[`materiaPrimaId_${index}`]} />
                    </div>

                    <div>
                      <InputField
                        label="Cantidad"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={detalle.cantidad}
                        onChange={(e) =>
                          handleDetailChange(index, "cantidad", e.target.value)
                        }
                        placeholder="Ej. 10"
                      />
                      <FormError error={errors[`cantidad_${index}`]} />
                    </div>

                    <div>
                      <InputField
                        label="Precio unitario"
                        type="number"
                        min="0"
                        step="0.01"
                        value={detalle.precioUnitario}
                        onChange={(e) =>
                          handleDetailChange(
                            index,
                            "precioUnitario",
                            e.target.value
                          )
                        }
                        placeholder="Ej. 15.50"
                      />
                      <FormError error={errors[`precioUnitario_${index}`]} />
                    </div>

                    <div className="md:col-span-3">
                      <InputField
                        label="Subtotal"
                        value={`Bs ${subtotal.toFixed(2)}`}
                        disabled
                      />
                    </div>

                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => removeDetail(index)}
                        className="w-full"
                        disabled={form.detalles.length === 1}
                      >
                        Quitar
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F] dark:text-white">
              <ShoppingCart size={18} />
              Información
            </div>
            <p className="mt-2 leading-6">
              Esta vista envía al backend una compra con proveedor, fecha,
              estado, observaciones y detalles. El backend calcula el total y
              registra el movimiento de inventario.
            </p>
          </div>

          <FormError error={errors.general} />

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              Registrar compra
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!purchaseToDelete}
        onClose={() => setPurchaseToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja compra"
        message={
          purchaseToDelete
            ? `¿Seguro que deseas dar de baja la compra #${purchaseToDelete.id}?`
            : ""
        }
      />

      <ConfirmDialog
        isOpen={!!purchaseToRestore}
        onClose={() => setPurchaseToRestore(null)}
        onConfirm={handleRestore}
        title="Restaurar compra"
        message={
          purchaseToRestore
            ? `¿Seguro que deseas restaurar la compra #${purchaseToRestore.id}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default PurchasesPage;