import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  CircleAlert,
  CircleCheck,
  CircleX,
  Package,
  RefreshCcw,
  Settings2,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import StatCard from "../../components/common/StatCard";
import SearchInput from "../../components/common/SearchInput";
import TableContainer from "../../components/common/TableContainer";
import FormError from "../../components/common/FormError";
import Badge from "../../components/common/Badge";
import { useToast } from "../../context/ToastContext";

import {
  getInventario,
  getInventarioStockBajo,
} from "../../services/inventoryService";
import { createMovimientoInventario } from "../../services/inventoryMovementService";

const emptyMovementForm = {
  materiaPrimaId: "",
  tipoMovimiento: "entrada",
  cantidad: "",
  nuevoStock: "",
  motivo: "",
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
          const optionValue = typeof option === "object" ? option.value : option;
          const optionLabel = typeof option === "object" ? option.label : option;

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

function StatusBadge({ activo }) {
  return (
    <Badge
      variant={activo ? "success" : "danger"}
      icon={activo ? CircleCheck : CircleX}
    >
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

function StockStatusBadge({ cantidadDisponible, stockMinimo, activo }) {
  if (!activo) {
    return (
      <Badge variant="neutral" icon={CircleX}>
        Inactivo
      </Badge>
    );
  }

  if (Number(cantidadDisponible) <= 0) {
    return (
      <Badge variant="danger" icon={CircleAlert}>
        Sin stock
      </Badge>
    );
  }

  if (Number(cantidadDisponible) <= Number(stockMinimo)) {
    return (
      <Badge variant="warning" icon={AlertTriangle}>
        Stock bajo
      </Badge>
    );
  }

  return (
    <Badge variant="success" icon={Package}>
      Normal
    </Badge>
  );
}

function InventoryRawMaterialsPage() {
  const { showToast } = useToast();

  const [inventory, setInventory] = useState([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [showInactive, setShowInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [form, setForm] = useState(emptyMovementForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadInventory();
  }, [lowStockOnly]);

  const loadInventory = async () => {
    try {
      setLoading(true);

      const data = lowStockOnly
        ? await getInventarioStockBajo()
        : await getInventario();

      setInventory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar inventario",
        message: "No se pudo obtener la información del inventario.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredInventory = useMemo(() => {
    const term = search.toLowerCase().trim();

    let result = inventory;

    if (!showInactive) {
      result = result.filter((item) => item.activo);
    }

    if (!term) return result;

    return result.filter((item) => {
      return (
        (item.nombre || "").toLowerCase().includes(term) ||
        (item.codigo || "").toLowerCase().includes(term) ||
        (item.unidadMedida || "").toLowerCase().includes(term) ||
        (item.activo ? "activo" : "inactivo").includes(term)
      );
    });
  }, [inventory, search, showInactive]);

  const stats = useMemo(() => {
    const total = inventory.length;
    const active = inventory.filter((i) => i.activo).length;
    const lowStock = inventory.filter(
      (i) =>
        i.activo &&
        Number(i.cantidadDisponible) > 0 &&
        Number(i.cantidadDisponible) <= Number(i.stockMinimo)
    ).length;
    const noStock = inventory.filter(
      (i) => i.activo && Number(i.cantidadDisponible) <= 0
    ).length;

    return { total, active, lowStock, noStock };
  }, [inventory]);

  const openMovementModal = (item, tipo) => {
    if (!item.activo) {
      showToast({
        type: "warning",
        title: "Materia prima inactiva",
        message: "No puedes registrar movimientos para una materia prima inactiva.",
      });
      return;
    }

    setSelectedItem(item);
    setForm({
      materiaPrimaId: item.materiaPrimaId,
      tipoMovimiento: tipo,
      cantidad: "",
      nuevoStock: "",
      motivo: "",
      observaciones: "",
    });
    setErrors({});
    setIsMovementModalOpen(true);
  };

  const closeMovementModal = () => {
    setSelectedItem(null);
    setForm(emptyMovementForm);
    setErrors({});
    setIsMovementModalOpen(false);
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

    if (!form.materiaPrimaId) {
      newErrors.materiaPrimaId = "La materia prima es obligatoria";
    }

    if (!form.tipoMovimiento) {
      newErrors.tipoMovimiento = "El tipo es obligatorio";
    }

    if (form.tipoMovimiento === "ajuste") {
      if (form.nuevoStock === "" || Number(form.nuevoStock) < 0) {
        newErrors.nuevoStock = "El nuevo stock debe ser 0 o mayor";
      }
    } else {
      if (form.cantidad === "" || Number(form.cantidad) <= 0) {
        newErrors.cantidad = "La cantidad debe ser mayor a 0";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitMovement = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      materiaPrimaId: Number(form.materiaPrimaId),
      tipoMovimiento: form.tipoMovimiento,
      motivo: form.motivo.trim() || null,
      observaciones: form.observaciones.trim() || null,
      ...(form.tipoMovimiento === "ajuste"
        ? { nuevoStock: Number(form.nuevoStock) }
        : { cantidad: Number(form.cantidad) }),
    };

    try {
      await createMovimientoInventario(payload);
      await loadInventory();

      showToast({
        type: "success",
        title: "Movimiento registrado",
        message: "El movimiento de inventario se registró correctamente.",
      });

      closeMovementModal();
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al registrar movimiento",
        message: error?.message || "No se pudo registrar el movimiento.",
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
      key: "unidadMedida",
      label: "Unidad",
      render: (row) => (
        <span className="text-slate-700">{row.unidadMedida}</span>
      ),
    },
    {
      key: "cantidadDisponible",
      label: "Stock actual",
      render: (row) => (
        <span className="font-semibold text-slate-700">
          {row.cantidadDisponible} {row.unidadMedida}
        </span>
      ),
    },
    {
      key: "stockMinimo",
      label: "Stock mínimo",
      render: (row) => (
        <span className="text-slate-700">
          {row.stockMinimo} {row.unidadMedida}
        </span>
      ),
    },
    {
      key: "activo",
      label: "Estado registro",
      render: (row) => <StatusBadge activo={row.activo} />,
    },
    {
      key: "estadoStock",
      label: "Estado stock",
      render: (row) => (
        <StockStatusBadge
          cantidadDisponible={row.cantidadDisponible}
          stockMinimo={row.stockMinimo}
          activo={row.activo}
        />
      ),
    },
    {
      key: "ultimaActualizacion",
      label: "Última actualización",
      render: (row) => (
        <span className="text-slate-700">
          {row.ultimaActualizacion
            ? new Date(row.ultimaActualizacion).toLocaleString()
            : "-"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openMovementModal(row, "entrada")}
            disabled={!row.activo}
            className="rounded-xl bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
            title="Registrar entrada"
          >
            <ArrowDownToLine size={16} />
          </button>

          <button
            onClick={() => openMovementModal(row, "salida")}
            disabled={!row.activo}
            className="rounded-xl bg-amber-100 p-2 text-amber-700 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
            title="Registrar salida"
          >
            <ArrowUpFromLine size={16} />
          </button>

          <button
            onClick={() => openMovementModal(row, "ajuste")}
            disabled={!row.activo}
            className="rounded-xl bg-sky-100 p-2 text-sky-700 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-50"
            title="Registrar ajuste"
          >
            <Settings2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Inventario de Materia Prima"
        subtitle="Control del stock actual, alertas y movimientos rápidos"
        action={
          <Button onClick={loadInventory} className="gap-2">
            <RefreshCcw size={18} />
            Actualizar
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total registros"
          value={stats.total}
          subtitle="Inventario cargado"
          icon={Archive}
        />
        <StatCard
          title="Activos"
          value={stats.active}
          subtitle="Materias primas vigentes"
          icon={CircleCheck}
          iconClassName="bg-emerald-100 text-emerald-700"
          valueClassName="text-emerald-700"
        />
        <StatCard
          title="Stock bajo"
          value={stats.lowStock}
          subtitle="Requieren reposición"
          icon={AlertTriangle}
          iconClassName="bg-amber-100 text-amber-700"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="Sin stock"
          value={stats.noStock}
          subtitle="No disponibles"
          icon={CircleAlert}
          iconClassName="bg-red-100 text-red-700"
          valueClassName="text-red-700"
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={!lowStockOnly ? "primary" : "outline"}
          onClick={() => setLowStockOnly(false)}
        >
          Todo el inventario
        </Button>

        <Button
          variant={lowStockOnly ? "primary" : "outline"}
          onClick={() => setLowStockOnly(true)}
        >
          Solo stock bajo
        </Button>

        <Button
          variant={showInactive ? "primary" : "outline"}
          onClick={() => setShowInactive((prev) => !prev)}
        >
          {showInactive ? "Ocultar inactivos" : "Mostrar inactivos"}
        </Button>
      </div>

      <TableContainer
        title="Lista de inventario"
        subtitle="Consulta el stock disponible y registra movimientos"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código, estado..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredInventory}
          loading={loading}
          emptyTitle="No hay registros de inventario"
          emptyDescription="Cuando registres materias primas, aparecerán aquí."
        />
      </TableContainer>

      <Modal
        isOpen={isMovementModalOpen}
        onClose={closeMovementModal}
        title="Registrar movimiento de inventario"
        size="md"
      >
        <form onSubmit={handleSubmitMovement} className="space-y-5">
          {selectedItem && (
            <div className="rounded-2xl bg-[#F8F5F0] p-4 text-sm text-slate-700">
              <p className="font-semibold text-[#1E3A5F]">{selectedItem.nombre}</p>
              <p className="mt-1 text-slate-600">
                Stock actual: {selectedItem.cantidadDisponible} {selectedItem.unidadMedida}
              </p>
              <p className="text-slate-600">
                Stock mínimo: {selectedItem.stockMinimo} {selectedItem.unidadMedida}
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <SelectField
                label="Tipo de movimiento"
                name="tipoMovimiento"
                value={form.tipoMovimiento}
                onChange={handleChange}
                options={[
                  { value: "entrada", label: "Entrada" },
                  { value: "salida", label: "Salida" },
                  { value: "ajuste", label: "Ajuste" },
                ]}
              />
              <FormError error={errors.tipoMovimiento} />
            </div>

            {form.tipoMovimiento === "ajuste" ? (
              <div>
                <InputField
                  label="Nuevo stock"
                  name="nuevoStock"
                  type="number"
                  min="0"
                  value={form.nuevoStock}
                  onChange={handleChange}
                  placeholder="Ej. 50"
                  required
                />
                <FormError error={errors.nuevoStock} />
              </div>
            ) : (
              <div>
                <InputField
                  label="Cantidad"
                  name="cantidad"
                  type="number"
                  min="0.01"
                  value={form.cantidad}
                  onChange={handleChange}
                  placeholder="Ej. 10"
                  required
                />
                <FormError error={errors.cantidad} />
              </div>
            )}

            <div className="md:col-span-2">
              <InputField
                label="Motivo"
                name="motivo"
                value={form.motivo}
                onChange={handleChange}
                placeholder="Ej. Compra, producción, ajuste por conteo"
              />
              <FormError error={errors.motivo} />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Observaciones
              </label>
              <textarea
                name="observaciones"
                value={form.observaciones}
                onChange={handleChange}
                rows={4}
                placeholder="Observaciones del movimiento"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#D4A017] focus:ring-4 focus:ring-[#F4E6B2]/40"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={closeMovementModal} type="button">
              Cancelar
            </Button>
            <Button type="submit">Guardar movimiento</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

export default InventoryRawMaterialsPage;