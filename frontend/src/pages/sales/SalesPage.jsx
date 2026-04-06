import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  BadgeDollarSign,
  ReceiptText,
  UserRound,
  CreditCard,
  Wallet,
  Landmark,
  CircleCheck,
  CircleX,
  Package,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  CircleDollarSign,
  Truck,
  ShoppingBag,
  QrCode,
  Percent,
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
  getVentas,
  createVenta,
  deleteVenta,
} from "../../services/saleService";
import { getClientes } from "../../services/clientService";
import { getProducts } from "../../services/productService";

const emptyForm = {
  clienteId: "",
  userId: "",
  metodoPago: "efectivo",
  estado: "pendiente",
  tipoVenta: "mostrador",
  descuento: "",
  observaciones: "",
  detalles: [
    {
      productoId: "",
      cantidad: "",
      precioUnitario: "",
      descuento: "",
    },
  ],
};

const normalizeListResponse = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const formatSaleCode = (id) => `VTA-${String(id || 0).padStart(3, "0")}`;

const formatShortDate = (value) => {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleDateString("es-BO");
  } catch {
    return value;
  }
};

const formatMoney = (value) => `Bs ${Number(value || 0).toFixed(2)}`;

function StatusBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const config = {
    pagado: {
      label: "Pagada",
      className: "bg-emerald-100 text-emerald-700",
      icon: CircleCheck,
    },
    pendiente: {
      label: "Pendiente",
      className: "bg-amber-100 text-amber-700",
      icon: ReceiptText,
    },
    entregado: {
      label: "Entregada",
      className: "bg-blue-100 text-blue-700",
      icon: Package,
    },
    cancelado: {
      label: "Cancelada",
      className: "bg-red-100 text-red-700",
      icon: CircleX,
    },
  };

  const current = config[normalized] || {
    label: value || "Sin estado",
    className: "bg-slate-100 text-slate-700",
    icon: ReceiptText,
  };

  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${current.className}`}
    >
      <Icon size={14} />
      {current.label}
    </span>
  );
}

function PaymentMethodBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const config = {
    efectivo: {
      label: "Efectivo",
      className: "bg-emerald-100 text-emerald-700",
      icon: Wallet,
    },
    transferencia: {
      label: "Transferencia",
      className: "bg-blue-100 text-blue-700",
      icon: Landmark,
    },
    qr: {
      label: "QR",
      className: "bg-violet-100 text-violet-700",
      icon: QrCode,
    },
    credito: {
      label: "Crédito",
      className: "bg-amber-100 text-amber-700",
      icon: CreditCard,
    },
    crédito: {
      label: "Crédito",
      className: "bg-amber-100 text-amber-700",
      icon: CreditCard,
    },
  };

  const current = config[normalized] || {
    label: value || "-",
    className: "bg-slate-100 text-slate-700",
    icon: Wallet,
  };

  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${current.className}`}
    >
      <Icon size={14} />
      {current.label}
    </span>
  );
}

function TipoVentaBadge({ value }) {
  const normalized = (value || "").toLowerCase();

  const config = {
    mostrador: {
      label: "Mostrador",
      className: "bg-slate-100 text-slate-700",
      icon: ShoppingBag,
    },
    pedido: {
      label: "Pedido",
      className: "bg-amber-100 text-amber-700",
      icon: ReceiptText,
    },
    delivery: {
      label: "Delivery",
      className: "bg-sky-100 text-sky-700",
      icon: Truck,
    },
  };

  const current = config[normalized] || {
    label: value || "-",
    className: "bg-slate-100 text-slate-700",
    icon: ShoppingBag,
  };

  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${current.className}`}
    >
      <Icon size={14} />
      {current.label}
    </span>
  );
}

function QuantityBadge({ value }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
      <Package size={14} />
      {Number(value || 0)} Unidades
    </span>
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
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        step={step}
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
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
        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
      >
        {options.map((option) => (
          <option key={option.value ?? option} value={option.value ?? option}>
            {option.label ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}

function SalesPage() {
  const [sales, setSales] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadInitialData();
    loadVentas();
  }, []);

  const loadInitialData = async () => {
    try {
      const [clientesRes, productosRes] = await Promise.all([
        getClientes(),
        getProducts(),
      ]);

      setClients(normalizeListResponse(clientesRes));
      setProducts(normalizeListResponse(productosRes));
    } catch (error) {
      setApiError(error.message || "No se pudo cargar clientes o productos");
    }
  };

  const loadVentas = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await getVentas();
      const ventas = normalizeListResponse(response);

      setSales(ventas);
    } catch (error) {
      setApiError(error.message || "No se pudieron cargar las ventas");
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = useMemo(() => {
    const term = search.toLowerCase().trim();

    const activeSales = sales.filter((item) => item.activo !== false);

    if (!term) return activeSales;

    return activeSales.filter((item) => {
      const firstDetail = item.detalles?.[0];

      const text = [
        item.id,
        item.nombreCliente,
        item.fechaVenta,
        item.metodoPago,
        item.estado,
        item.tipoVenta,
        item.total,
        item.descuento,
        item.observaciones,
        firstDetail?.nombreProducto,
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(term);
    });
  }, [sales, search]);

  const stats = useMemo(() => {
    const total = sales.filter((item) => item.activo !== false).length;
    const paid = sales.filter(
      (item) =>
        item.activo !== false &&
        (item.estado || "").toLowerCase() === "pagado"
    ).length;
    const pending = sales.filter(
      (item) =>
        item.activo !== false &&
        (item.estado || "").toLowerCase() === "pendiente"
    ).length;
    const totalAmount = sales
      .filter((item) => item.activo !== false)
      .reduce((acc, item) => acc + Number(item.total || 0), 0);

    return { total, paid, pending, totalAmount };
  }, [sales]);

  const openCreateModal = () => {
    setForm(emptyForm);
    setErrors({});
    setApiError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setForm(emptyForm);
    setErrors({});
  };

  const openEditModal = (row) => {
    console.log("Editar venta:", row);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDetailChange = (index, field, value) => {
    setForm((prev) => {
      const updatedDetalles = [...prev.detalles];
      updatedDetalles[index] = {
        ...updatedDetalles[index],
        [field]: value,
      };

      return {
        ...prev,
        detalles: updatedDetalles,
      };
    });
  };

  const addDetailRow = () => {
    setForm((prev) => ({
      ...prev,
      detalles: [
        ...prev.detalles,
        {
          productoId: "",
          cantidad: "",
          precioUnitario: "",
          descuento: "",
        },
      ],
    }));
  };

  const removeDetailRow = (index) => {
    setForm((prev) => {
      if (prev.detalles.length === 1) return prev;

      return {
        ...prev,
        detalles: prev.detalles.filter((_, i) => i !== index),
      };
    });
  };

  const getDetailSubtotalBruto = (detail) => {
    const cantidad = Number(detail.cantidad || 0);
    const precioUnitario = Number(detail.precioUnitario || 0);
    return cantidad * precioUnitario;
  };

  const getDetailSubtotalNeto = (detail) => {
    const bruto = getDetailSubtotalBruto(detail);
    const descuento = Number(detail.descuento || 0);
    return bruto - descuento;
  };

  const subtotalBruto = useMemo(() => {
    return form.detalles.reduce((acc, detail) => {
      return acc + getDetailSubtotalBruto(detail);
    }, 0);
  }, [form.detalles]);

  const descuentoDetalles = useMemo(() => {
    return form.detalles.reduce((acc, detail) => {
      return acc + Number(detail.descuento || 0);
    }, 0);
  }, [form.detalles]);

  const descuentoGlobal = Number(form.descuento || 0);

  const formTotal = useMemo(() => {
    return subtotalBruto - descuentoDetalles - descuentoGlobal;
  }, [subtotalBruto, descuentoDetalles, descuentoGlobal]);

  const validateForm = () => {
    const newErrors = {};

    if (form.descuento !== "" && Number(form.descuento) < 0) {
      newErrors.descuento = "El descuento global no puede ser negativo";
    }

    form.detalles.forEach((detail, index) => {
      if (!detail.productoId) {
        newErrors[`productoId_${index}`] = "El producto es obligatorio";
      }

      if (detail.cantidad === "" || Number(detail.cantidad) <= 0) {
        newErrors[`cantidad_${index}`] = "La cantidad debe ser mayor a 0";
      }

      if (detail.precioUnitario === "" || Number(detail.precioUnitario) < 0) {
        newErrors[`precioUnitario_${index}`] =
          "El precio unitario no puede ser negativo";
      }

      if (detail.descuento !== "" && Number(detail.descuento) < 0) {
        newErrors[`descuento_${index}`] =
          "El descuento no puede ser negativo";
      }

      if (Number(detail.descuento || 0) > getDetailSubtotalBruto(detail)) {
        newErrors[`descuento_${index}`] =
          "El descuento no puede ser mayor al subtotal";
      }
    });

    if (formTotal < 0) {
      newErrors.total = "El total final no puede ser negativo";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);
      setApiError("");
      setSuccessMessage("");

      const payload = {
        clienteId: form.clienteId ? Number(form.clienteId) : null,
        userId: form.userId ? Number(form.userId) : null,
        metodoPago: form.metodoPago?.trim().toLowerCase(),
        estado: form.estado?.trim().toLowerCase(),
        tipoVenta: form.tipoVenta?.trim().toLowerCase(),
        descuento: form.descuento === "" ? 0 : Number(form.descuento),
        observaciones: form.observaciones?.trim() || null,
        detalles: form.detalles.map((item) => ({
          productoId: Number(item.productoId),
          cantidad: Number(item.cantidad),
          precioUnitario: Number(item.precioUnitario),
          descuento: item.descuento === "" ? 0 : Number(item.descuento),
        })),
      };

      await createVenta(payload);

      setSuccessMessage("Venta registrada correctamente");
      closeFormModal();
      await loadVentas();
    } catch (error) {
      setApiError(error.message || "No se pudo registrar la venta");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!saleToDelete) return;

    try {
      setApiError("");
      setSuccessMessage("");

      await deleteVenta(saleToDelete.id, {
        motivoBaja: "Baja lógica desde frontend",
      });

      setSaleToDelete(null);
      setSuccessMessage("Venta dada de baja correctamente");
      await loadVentas();
    } catch (error) {
      setApiError(error.message || "No se pudo dar de baja la venta");
    }
  };

  const columns = [
    {
      key: "venta",
      label: "Venta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">
            {formatSaleCode(row.id)}
          </p>
          <p className="text-xs text-slate-500">
            {formatShortDate(row.fechaVenta)}
          </p>
        </div>
      ),
    },
    {
      key: "clienteProducto",
      label: "Cliente / Producto",
      render: (row) => {
        const firstDetail = row.detalles?.[0];
        const extraCount = (row.detalles?.length || 0) - 1;

        return (
          <div>
            <p className="flex items-center gap-2 font-medium text-slate-800">
              <UserRound size={15} className="text-slate-400" />
              {row.nombreCliente || "Cliente ocasional"}
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <Package size={14} className="text-slate-400" />
              {firstDetail?.nombreProducto || "Sin producto"}
              {extraCount > 0 && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  +{extraCount} más
                </span>
              )}
            </p>
          </div>
        );
      },
    },
    {
      key: "tipoVenta",
      label: "Tipo",
      render: (row) => <TipoVentaBadge value={row.tipoVenta} />,
    },
    {
      key: "cantidad",
      label: "Cantidad",
      render: (row) => {
        const totalCantidad =
          row.detalles?.reduce(
            (acc, detail) => acc + Number(detail.cantidad || 0),
            0
          ) || 0;

        return <QuantityBadge value={totalCantidad} />;
      },
    },
    {
      key: "pago",
      label: "Pago",
      render: (row) => <PaymentMethodBadge value={row.metodoPago} />,
    },
    {
      key: "descuento",
      label: "Descuento",
      render: (row) =>
        Number(row.descuento || 0) > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            <Percent size={12} />
            {formatMoney(row.descuento)}
          </span>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      key: "total",
      label: "Total",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <BadgeDollarSign size={15} className="text-[#1E3A5F]" />
          <span className="font-semibold">{formatMoney(row.total)}</span>
        </div>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (row) => <StatusBadge value={row.estado} />,
    },
    {
      key: "acciones",
      label: "Acciones",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
            title="Editar"
            type="button"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => setSaleToDelete(row)}
            className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
            title="Dar de baja"
            type="button"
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
        title="Ventas"
        subtitle="Gestión de ventas y control comercial"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva venta
          </Button>
        }
      />

      {!!apiError && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {apiError}
        </div>
      )}

      {!!successMessage && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total ventas"
          value={stats.total}
          subtitle="Ventas registradas"
          icon={ClipboardList}
        />
        <StatCard
          title="Pagadas"
          value={stats.paid}
          subtitle="Ventas cobradas"
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Pendientes"
          value={stats.pending}
          subtitle="Requieren seguimiento"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Ingreso total"
          value={formatMoney(stats.totalAmount)}
          subtitle="Monto acumulado"
          icon={CircleDollarSign}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de ventas"
        subtitle="Administra clientes, productos, montos y estado de cada venta"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por venta, cliente, producto o tipo..."
            className="w-full md:w-80"
          />
        }
      >
        <Table
          columns={columns}
          data={filteredSales}
          loading={loading}
          emptyTitle="No hay ventas registradas"
          emptyDescription="Cuando registres ventas, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title="Nueva venta"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Cliente"
                name="clienteId"
                value={form.clienteId}
                onChange={handleChange}
                options={[
                  { value: "", label: "Cliente ocasional" },
                  ...clients.map((client) => ({
                    value: client.id,
                    label: `${client.nombre} ${client.apellido || ""}`.trim(),
                  })),
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Método de pago"
                name="metodoPago"
                value={form.metodoPago}
                onChange={handleChange}
                options={[
                  { value: "efectivo", label: "Efectivo" },
                  { value: "transferencia", label: "Transferencia" },
                  { value: "qr", label: "QR" },
                  { value: "credito", label: "Crédito" },
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="estado"
                value={form.estado}
                onChange={handleChange}
                options={[
                  { value: "pendiente", label: "Pendiente" },
                  { value: "pagado", label: "Pagado" },
                  { value: "entregado", label: "Entregado" },
                  { value: "anulado", label: "Anulado" },
                ]}
              />
            </div>

            <div>
              <SelectField
                label="Tipo de venta"
                name="tipoVenta"
                value={form.tipoVenta}
                onChange={handleChange}
                options={[
                  { value: "mostrador", label: "Mostrador" },
                  { value: "pedido", label: "Pedido" },
                  { value: "delivery", label: "Delivery" },
                ]}
              />
            </div>

            <div>
              <InputField
                label="Descuento global"
                name="descuento"
                type="number"
                value={form.descuento}
                onChange={handleChange}
                placeholder="Ej. 2.00"
                min="0"
                step="0.01"
              />
              <FormError error={errors.descuento} />
            </div>

            <div className="md:col-span-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Observaciones
                </label>
                <textarea
                  name="observaciones"
                  value={form.observaciones}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Ej. Venta en mostrador, pedido especial..."
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1E3A5F]">
                  Detalles de la venta
                </h3>
                <p className="text-sm text-slate-500">
                  Agrega uno o varios productos a la venta
                </p>
              </div>

              <Button type="button" onClick={addDetailRow} className="gap-2">
                <Plus size={16} />
                Agregar detalle
              </Button>
            </div>

            <div className="space-y-4">
              {form.detalles.map((detail, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-semibold text-slate-700">
                      Detalle #{index + 1}
                    </h4>

                    {form.detalles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDetailRow(index)}
                        className="rounded-xl bg-red-100 p-2 text-red-700 transition hover:bg-red-200"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="md:col-span-2">
                      <SelectField
                        label="Producto"
                        name={`productoId_${index}`}
                        value={detail.productoId}
                        onChange={(e) =>
                          handleDetailChange(index, "productoId", e.target.value)
                        }
                        options={[
                          { value: "", label: "Selecciona un producto" },
                          ...products.map((product) => ({
                            value: product.id,
                            label: product.nombre,
                          })),
                        ]}
                      />
                      <FormError error={errors[`productoId_${index}`]} />
                    </div>

                    <div>
                      <InputField
                        label="Cantidad"
                        name={`cantidad_${index}`}
                        type="number"
                        value={detail.cantidad}
                        onChange={(e) =>
                          handleDetailChange(index, "cantidad", e.target.value)
                        }
                        placeholder="Ej. 10"
                        min="0.01"
                        step="0.01"
                      />
                      <FormError error={errors[`cantidad_${index}`]} />
                    </div>

                    <div>
                      <InputField
                        label="Precio unitario"
                        name={`precioUnitario_${index}`}
                        type="number"
                        value={detail.precioUnitario}
                        onChange={(e) =>
                          handleDetailChange(
                            index,
                            "precioUnitario",
                            e.target.value
                          )
                        }
                        placeholder="Ej. 0.50"
                        min="0"
                        step="0.01"
                      />
                      <FormError error={errors[`precioUnitario_${index}`]} />
                    </div>

                    <div>
                      <InputField
                        label="Descuento"
                        name={`descuento_${index}`}
                        type="number"
                        value={detail.descuento}
                        onChange={(e) =>
                          handleDetailChange(index, "descuento", e.target.value)
                        }
                        placeholder="Ej. 1.00"
                        min="0"
                        step="0.01"
                      />
                      <FormError error={errors[`descuento_${index}`]} />
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl bg-white px-4 py-3 text-sm font-medium text-slate-700">
                      Bruto: {formatMoney(getDetailSubtotalBruto(detail))}
                    </div>
                    <div className="rounded-2xl bg-white px-4 py-3 text-sm font-medium text-amber-700">
                      Descuento: {formatMoney(detail.descuento || 0)}
                    </div>
                    <div className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#1E3A5F]">
                      Neto: {formatMoney(getDetailSubtotalNeto(detail))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {errors.total && (
              <div className="mt-4">
                <FormError error={errors.total} />
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <div className="space-y-2 rounded-2xl bg-[#1E3A5F] px-5 py-4 text-white shadow-lg">
                <p className="text-xs uppercase tracking-wide text-slate-200">
                  Resumen
                </p>
                <p className="text-sm">Subtotal bruto: {formatMoney(subtotalBruto)}</p>
                <p className="text-sm">
                  Descuento detalles: {formatMoney(descuentoDetalles)}
                </p>
                <p className="text-sm">
                  Descuento global: {formatMoney(descuentoGlobal)}
                </p>
                <p className="border-t border-white/20 pt-2 text-xl font-bold">
                  Total: {formatMoney(formTotal)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Registrar venta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!saleToDelete}
        onClose={() => setSaleToDelete(null)}
        onConfirm={handleDelete}
        title="Dar de baja venta"
        message={
          saleToDelete
            ? `¿Seguro que deseas dar de baja la venta ${formatSaleCode(
                saleToDelete.id
              )}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default SalesPage;