import { useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  ShoppingCart,
  CalendarDays,
  ReceiptText,
  Truck,
  BadgeDollarSign,
  CircleCheck,
  CircleX,
  CreditCard,
  Wallet,
  Landmark,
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

const initialPurchases = [
  {
    id: 1,
    supplier: "Distribuidora La Estrella",
    invoiceNumber: "FAC-00125",
    purchaseDate: "2026-03-20",
    paymentMethod: "Transferencia",
    total: 850.5,
    status: "Registrada",
  },
  {
    id: 2,
    supplier: "Insumos Panaderos SRL",
    invoiceNumber: "FAC-00126",
    purchaseDate: "2026-03-21",
    paymentMethod: "Efectivo",
    total: 420,
    status: "Pagada",
  },
  {
    id: 3,
    supplier: "Comercial Andina",
    invoiceNumber: "FAC-00127",
    purchaseDate: "2026-03-22",
    paymentMethod: "Crédito",
    total: 1260.9,
    status: "Pendiente",
  },
];

const emptyForm = {
  supplier: "",
  invoiceNumber: "",
  purchaseDate: "",
  paymentMethod: "Efectivo",
  total: "",
  status: "Registrada",
};

function StatusBadge({ value }) {
  const variants = {
    Registrada: "info",
    Pagada: "success",
    Pendiente: "warning",
    Anulada: "danger",
  };

  const icons = {
    Registrada: ReceiptText,
    Pagada: CircleCheck,
    Pendiente: AlertTriangle,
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

function PurchasesPage() {
  const [purchases, setPurchases] = useState(initialPurchases);
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const filteredPurchases = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return purchases;

    return purchases.filter(
      (item) =>
        item.supplier.toLowerCase().includes(term) ||
        item.invoiceNumber.toLowerCase().includes(term) ||
        item.purchaseDate.toLowerCase().includes(term) ||
        item.paymentMethod.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term)
    );
  }, [purchases, search]);

  const stats = useMemo(() => {
    const total = purchases.length;
    const paid = purchases.filter((p) => p.status === "Pagada").length;
    const pending = purchases.filter((p) => p.status === "Pendiente").length;
    const totalAmount = purchases.reduce(
      (acc, item) => acc + Number(item.total),
      0
    );

    return { total, paid, pending, totalAmount };
  }, [purchases]);

  const openCreateModal = () => {
    setEditingPurchase(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingPurchase(item);
    setForm({
      supplier: item.supplier,
      invoiceNumber: item.invoiceNumber,
      purchaseDate: item.purchaseDate,
      paymentMethod: item.paymentMethod,
      total: item.total,
      status: item.status,
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingPurchase(null);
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

    if (!form.supplier.trim()) {
      newErrors.supplier = "El proveedor es obligatorio";
    }
    if (!form.invoiceNumber.trim()) {
      newErrors.invoiceNumber = "El comprobante es obligatorio";
    }
    if (!form.purchaseDate.trim()) {
      newErrors.purchaseDate = "La fecha es obligatoria";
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
      supplier: form.supplier,
      invoiceNumber: form.invoiceNumber,
      purchaseDate: form.purchaseDate,
      paymentMethod: form.paymentMethod,
      total: Number(form.total),
      status: form.status,
    };

    if (editingPurchase) {
      setPurchases((prev) =>
        prev.map((item) =>
          item.id === editingPurchase.id ? { ...item, ...payload } : item
        )
      );
    } else {
      setPurchases((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }

    closeFormModal();
  };

  const handleDelete = () => {
    if (!purchaseToDelete) return;

    setPurchases((prev) =>
      prev.filter((item) => item.id !== purchaseToDelete.id)
    );
    setPurchaseToDelete(null);
  };

  const columns = [
    {
      key: "supplier",
      label: "Proveedor",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.supplier}</p>
          <p className="text-xs text-slate-500">{row.invoiceNumber}</p>
        </div>
      ),
    },
    {
      key: "purchaseDate",
      label: "Fecha",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-700">
          <CalendarDays size={15} className="text-slate-400" />
          <span>{row.purchaseDate}</span>
        </div>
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
            onClick={() => setPurchaseToDelete(row)}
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
        title="Compras"
        subtitle="Gestión de compras y abastecimiento"
        action={
          <Button onClick={openCreateModal} className="gap-2">
            <Plus size={18} />
            Nueva compra
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total compras"
          value={stats.total}
          subtitle="Compras registradas"
          icon={ClipboardList}
        />
        <StatCard
          title="Pagadas"
          value={stats.paid}
          subtitle="Compras finalizadas"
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
          title="Monto total"
          value={`Bs ${stats.totalAmount.toFixed(2)}`}
          subtitle="Importe acumulado"
          icon={CircleDollarSign}
          iconClassName="bg-blue-100 text-blue-700"
          valueClassName="text-blue-700"
        />
      </div>

      <TableContainer
        title="Lista de compras"
        subtitle="Administra proveedores, comprobantes, pagos y estados"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por proveedor, comprobante o estado..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredPurchases}
          emptyTitle="No hay compras registradas"
          emptyDescription="Cuando registres compras, aparecerán en esta tabla."
        />
      </TableContainer>

      <Modal
        isOpen={isFormOpen}
        onClose={closeFormModal}
        title={editingPurchase ? "Editar compra" : "Nueva compra"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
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

            <div>
              <InputField
                label="Nro. comprobante"
                name="invoiceNumber"
                value={form.invoiceNumber}
                onChange={handleChange}
                placeholder="Ej. FAC-00125"
                required
              />
              <FormError error={errors.invoiceNumber} />
            </div>

            <div>
              <InputField
                label="Fecha de compra"
                name="purchaseDate"
                type="date"
                value={form.purchaseDate}
                onChange={handleChange}
                required
              />
              <FormError error={errors.purchaseDate} />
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
              <InputField
                label="Total"
                name="total"
                type="number"
                value={form.total}
                onChange={handleChange}
                placeholder="Ej. 850.50"
                required
              />
              <FormError error={errors.total} />
            </div>

            <div>
              <SelectField
                label="Estado"
                name="status"
                value={form.status}
                onChange={handleChange}
                options={["Registrada", "Pagada", "Pendiente", "Anulada"]}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-[#1E3A5F]">
              <ShoppingCart size={18} />
              Información de la compra
            </div>
            <p className="mt-2 leading-6">
              Aquí puedes registrar compras realizadas a proveedores, controlar
              comprobantes, método de pago, fecha y estado de cada operación
              para mejorar el abastecimiento y el control financiero.
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <Truck size={16} className="text-[#1E3A5F]" />
                <span>Proveedor</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <ReceiptText size={16} className="text-[#1E3A5F]" />
                <span>Comprobante</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white p-3">
                <BadgeDollarSign size={16} className="text-[#1E3A5F]" />
                <span>Control total</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeFormModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">
              {editingPurchase ? "Guardar cambios" : "Registrar compra"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!purchaseToDelete}
        onClose={() => setPurchaseToDelete(null)}
        onConfirm={handleDelete}
        title="Eliminar compra"
        message={
          purchaseToDelete
            ? `¿Seguro que deseas eliminar la compra ${purchaseToDelete.invoiceNumber}?`
            : ""
        }
      />
    </AppLayout>
  );
}

export default PurchasesPage;