import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  BadgeDollarSign,
  CalendarDays,
  ReceiptText,
  ShoppingBag,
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

const initialSales = [
  {
    id: 1,
    saleNumber: "VTA-001",
    saleDate: "2026-03-21",
    clientName: "Ana Quispe",
    productName: "Pan Marraqueta",
    quantity: 120,
    unit: "Unidades",
    unitPrice: 0.5,
    total: 60,
    paymentMethod: "Efectivo",
    status: "Pagada",
  },
  {
    id: 2,
    saleNumber: "VTA-002",
    saleDate: "2026-03-22",
    clientName: "Luis Mamani",
    productName: "Pan Integral",
    quantity: 80,
    unit: "Unidades",
    unitPrice: 0.8,
    total: 64,
    paymentMethod: "Transferencia",
    status: "Pagada",
  },
  {
    id: 3,
    saleNumber: "VTA-003",
    saleDate: "2026-03-23",
    clientName: "Carla Flores",
    productName: "Pan de Queso",
    quantity: 40,
    unit: "Unidades",
    unitPrice: 1.5,
    total: 60,
    paymentMethod: "Crédito",
    status: "Pendiente",
  },
];

const emptyForm = {
  saleNumber: "",
  saleDate: "",
  clientName: "",
  productName: "",
  quantity: "",
  unit: "Unidades",
  unitPrice: "",
  total: "",
  paymentMethod: "Efectivo",
  status: "Pagada",
};

function StatusBadge({ value }) {
  const variants = {
    Pagada: "success",
    Pendiente: "warning",
    Anulada: "danger",
  };

  const icons = {
    Pagada: CircleCheck,
    Pendiente: ReceiptText,
    Anulada: CircleX,
  };

  return (
    <Badge
      variant={variants[value] || "neutral"}
      icon={icons[value] || ReceiptText}
    >
      {value}
    </Badge>
  );
}

function PaymentMethodBadge({ value }) {
  const iconMap = {
    Efectivo: Wallet,
    Transferencia: Landmark,
    Tarjeta: CreditCard,
    Crédito: ReceiptText,
  };

  const variantMap = {
    Efectivo: "success",
    Transferencia: "info",
    Tarjeta: "violet",
    Crédito: "warning",
  };

  return (
    <Badge
      variant={variantMap[value] || "neutral"}
      icon={iconMap[value] || Wallet}
    >
      {value}
    </Badge>
  );
}

function QuantityBadge({ value, unit }) {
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

function SalesPage() {
  const [sales, setSales] = useState(initialSales);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [saleToDelete, setSaleToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredSales = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return sales;

    return sales.filter(
      (item) =>
        item.saleNumber.toLowerCase().includes(term) ||
        item.saleDate.toLowerCase().includes(term) ||
        item.clientName.toLowerCase().includes(term) ||
        item.productName.toLowerCase().includes(term) ||
        item.paymentMethod.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term)
    );
  }, [sales, search]);

  const stats = useMemo(() => {
    const total = sales.length;
    const paid = sales.filter((s) => s.status === "Pagada").length;
    const pending = sales.filter((s) => s.status === "Pendiente").length;
    const totalAmount = sales.reduce((acc, item) => acc + Number(item.total), 0);

    return { total, paid, pending, totalAmount };
  }, [sales]);

  const openCreateModal = () => {
    setEditingSale(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingSale(item);
    setForm({
      saleNumber: item.saleNumber,
      saleDate: item.saleDate,
      clientName: item.clientName,
      productName: item.productName,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      total: item.total,
      paymentMethod: item.paymentMethod,
      status: item.status,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingSale(null);
    setForm(emptyForm);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "quantity" || name === "unitPrice") {
        const quantity =
          name === "quantity" ? Number(value || 0) : Number(updated.quantity || 0);
        const unitPrice =
          name === "unitPrice" ? Number(value || 0) : Number(updated.unitPrice || 0);

        updated.total = quantity * unitPrice;
      }

      return updated;
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.saleNumber.trim()) {
      newErrors.saleNumber = "El número de venta es obligatorio";
    }
    if (!form.saleDate.trim()) {
      newErrors.saleDate = "La fecha es obligatoria";
    }
    if (!form.clientName.trim()) {
      newErrors.clientName = "El cliente es obligatorio";
    }
    if (!form.productName.trim()) {
      newErrors.productName = "El producto es obligatorio";
    }

    if (form.quantity === "" || Number(form.quantity) <= 0) {
      newErrors.quantity = "La cantidad debe ser mayor a 0";
    }

    if (form.unitPrice === "" || Number(form.unitPrice) < 0) {
      newErrors.unitPrice = "El precio unitario debe ser 0 o mayor";
    }

    if (form.total === "" || Number(form.total) < 0) {
      newErrors.total = "El total debe ser 0 o mayor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      saleNumber: form.saleNumber,
      saleDate: form.saleDate,
      clientName: form.clientName,
      productName: form.productName,
      quantity: Number(form.quantity),
      unit: form.unit,
      unitPrice: Number(form.unitPrice),
      total: Number(form.total),
      paymentMethod: form.paymentMethod,
      status: form.status,
    };

    if (editingSale) {
      setSales((prev) =>
        prev.map((item) =>
          item.id === editingSale.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setSales((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!saleToDelete) return;

    setSales((prev) => prev.filter((item) => item.id !== saleToDelete.id));
    setSaleToDelete(null);
  };

  const columns = [
    {
      key: "saleNumber",
      label: "Venta",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.saleNumber}</p>
          <p className="text-xs text-slate-500">{row.saleDate}</p>
        </div>
      ),
    },
    {
      key: "clientName",
      label: "Cliente / Producto",
      render: (row) => (
        <div>
          <p className="flex items-center gap-2 font-medium text-slate-800">
            <UserRound size={15} className="text-slate-400" />
            {row.clientName}
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <ShoppingBag size={14} className="text-slate-400" />
            {row.productName}
          </p>
        </div>
      ),
    },
    {
      key: "quantity",
      label: "Cantidad",
      render: (row) => <QuantityBadge value={row.quantity} unit={row.unit} />,
    },
    {
      key: "unitPrice",
      label: "Precio unitario",
      render: (row) => (
        <span className="font-medium text-slate-700">Bs {row.unitPrice}</span>
      ),
    },
    {
      key: "paymentMethod",
      label: "Pago",
      render: (row) => <PaymentMethodBadge value={row.paymentMethod} />,
    },
    {
      key: "total",
      label: "Total",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <BadgeDollarSign size={15} className="text-[#1E3A5F]" />
          <span className="font-semibold">Bs {row.total}</span>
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
          <button
            onClick={() => openEditModal(row)}
            className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200"
            title="Editar"
          >
            <Pencil size={16} />
          </button>

          <button
            onClick={() => setSaleToDelete(row)}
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
        title="Ventas"
        subtitle="Gestión de ventas y control comercial"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva venta
          </Button>
        }
      />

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
          value={`Bs ${stats.totalAmount.toFixed(2)}`}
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
            placeholder="Buscar por venta, cliente o producto..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredSales}
          emptyTitle="No hay ventas registradas"
          emptyDescription="Cuando registres ventas, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingSale ? "Editar venta" : "Nueva venta"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <InputField
                label="Número de venta"
                name="saleNumber"
                value={form.saleNumber}
                onChange={handleChange}
                placeholder="Ej. VTA-001"
                required
              />
              <FormError error={errors.saleNumber} />
            </div>

            <div>
              <InputField
                label="Fecha de venta"
                name="saleDate"
                type="date"
                value={form.saleDate}
                onChange={handleChange}
                required
              />
              <FormError error={errors.saleDate} />
            </div>

            <div>
              <InputField
                label="Cliente"
                name="clientName"
                value={form.clientName}
                onChange={handleChange}
                placeholder="Ej. Ana Quispe"
                required
              />
              <FormError error={errors.clientName} />
            </div>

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
                label="Cantidad"
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange}
                placeholder="Ej. 100"
                required
              />
              <FormError error={errors.quantity} />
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
              <InputField
                label="Precio unitario"
                name="unitPrice"
                type="number"
                value={form.unitPrice}
                onChange={handleChange}
                placeholder="Ej. 0.50"
                required
              />
              <FormError error={errors.unitPrice} />
            </div>

            <div>
              <InputField
                label="Total"
                name="total"
                type="number"
                value={form.total}
                onChange={handleChange}
                placeholder="Total calculado"
                required
              />
              <FormError error={errors.total} />
            </div>

            <div>
              <SelectField
                label="Método de pago"
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
                options={["Efectivo", "Transferencia", "Tarjeta", "Crédito"]}
              />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Pagada", "Pendiente", "Anulada"]}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <BadgeDollarSign size={18} />
              Información de la venta
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar ventas realizadas, controlar cliente,
              producto, cantidad, método de pago, total de la operación y el
              estado comercial de cada transacción.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <UserRound size={16} className="text-[#1E3A5F]" />
                <span>Cliente</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <ShoppingBag size={16} className="text-[#1E3A5F]" />
                <span>Producto</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <CalendarDays size={16} className="text-[#1E3A5F]" />
                <span>Seguimiento</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingSale ? "Guardar cambios" : "Registrar venta"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!saleToDelete}
        onClose={() => setSaleToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar venta"
        message={
          saleToDelete
            ? `¿Seguro que deseas eliminar la venta ${saleToDelete.saleNumber}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default SalesPage;