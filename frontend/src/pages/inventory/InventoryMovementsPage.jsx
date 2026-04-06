import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Filter, RefreshCcw, Settings2 } from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import PageHeader from "../../components/common/PageHeader";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import StatCard from "../../components/common/StatCard";
import SearchInput from "../../components/common/SearchInput";
import TableContainer from "../../components/common/TableContainer";
import Badge from "../../components/common/Badge";
import { useToast } from "../../context/ToastContext";

import {
  getMovimientosInventario,
  getMovimientosByTipo,
} from "../../services/inventoryMovementService";

function MovementTypeBadge({ value }) {
  if (value === "entrada") {
    return (
      <Badge variant="success" icon={ArrowDownToLine}>
        Entrada
      </Badge>
    );
  }

  if (value === "salida") {
    return (
      <Badge variant="warning" icon={ArrowUpFromLine}>
        Salida
      </Badge>
    );
  }

  return (
    <Badge variant="info" icon={Settings2}>
      Ajuste
    </Badge>
  );
}

function InventoryMovementsPage() {
  const { showToast } = useToast();

  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("todos");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadMovements();
  }, [typeFilter]);

  const loadMovements = async () => {
    try {
      setLoading(true);

      const data =
        typeFilter === "todos"
          ? await getMovimientosInventario()
          : await getMovimientosByTipo(typeFilter);

      setMovements(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showToast({
        type: "danger",
        title: "Error al cargar movimientos",
        message: "No se pudo obtener el historial de movimientos.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredMovements = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return movements;

    return movements.filter((item) => {
      return (
        (item.nombreMateriaPrima || "").toLowerCase().includes(term) ||
        (item.codigoMateriaPrima || "").toLowerCase().includes(term) ||
        (item.tipoMovimiento || "").toLowerCase().includes(term) ||
        (item.motivo || "").toLowerCase().includes(term)
      );
    });
  }, [movements, search]);

  const stats = useMemo(() => {
    const total = movements.length;
    const entradas = movements.filter((m) => m.tipoMovimiento === "entrada").length;
    const salidas = movements.filter((m) => m.tipoMovimiento === "salida").length;
    const ajustes = movements.filter((m) => m.tipoMovimiento === "ajuste").length;

    return { total, entradas, salidas, ajustes };
  }, [movements]);

  const columns = [
    {
      key: "creadoEn",
      label: "Fecha",
      render: (row) => (
        <span className="text-slate-700">
          {row.creadoEn ? new Date(row.creadoEn).toLocaleString() : "-"}
        </span>
      ),
    },
    {
      key: "nombreMateriaPrima",
      label: "Materia prima",
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.nombreMateriaPrima}</p>
          <p className="text-xs text-slate-500">{row.codigoMateriaPrima}</p>
        </div>
      ),
    },
    {
      key: "tipoMovimiento",
      label: "Tipo",
      render: (row) => <MovementTypeBadge value={row.tipoMovimiento} />,
    },
    {
      key: "cantidad",
      label: "Cantidad",
      render: (row) => (
        <span className="text-slate-700">
          {row.cantidad} {row.unidadMedida}
        </span>
      ),
    },
    {
      key: "motivo",
      label: "Motivo",
      render: (row) => <span className="text-slate-700">{row.motivo || "-"}</span>,
    },
    {
      key: "stockAnterior",
      label: "Stock anterior",
      render: (row) => (
        <span className="text-slate-700">
          {row.stockAnterior} {row.unidadMedida}
        </span>
      ),
    },
    {
      key: "stockNuevo",
      label: "Stock nuevo",
      render: (row) => (
        <span className="font-medium text-slate-700">
          {row.stockNuevo} {row.unidadMedida}
        </span>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Movimientos de Inventario"
        subtitle="Historial de entradas, salidas y ajustes de materia prima"
        action={
          <Button onClick={loadMovements} className="gap-2">
            <RefreshCcw size={18} />
            Actualizar
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total movimientos" value={stats.total} subtitle="Registros actuales" icon={Filter} />
        <StatCard title="Entradas" value={stats.entradas} subtitle="Ingresos al stock" icon={ArrowDownToLine} />
        <StatCard title="Salidas" value={stats.salidas} subtitle="Consumo o egreso" icon={ArrowUpFromLine} />
        <StatCard title="Ajustes" value={stats.ajustes} subtitle="Correcciones manuales" icon={Settings2} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={typeFilter === "todos" ? "primary" : "outline"}
          onClick={() => setTypeFilter("todos")}
        >
          Todos
        </Button>

        <Button
          variant={typeFilter === "entrada" ? "primary" : "outline"}
          onClick={() => setTypeFilter("entrada")}
        >
          Entradas
        </Button>

        <Button
          variant={typeFilter === "salida" ? "primary" : "outline"}
          onClick={() => setTypeFilter("salida")}
        >
          Salidas
        </Button>

        <Button
          variant={typeFilter === "ajuste" ? "primary" : "outline"}
          onClick={() => setTypeFilter("ajuste")}
        >
          Ajustes
        </Button>
      </div>

      <TableContainer
        title="Historial de movimientos"
        subtitle="Consulta la trazabilidad completa del inventario"
        actions={
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por materia prima, código, motivo..."
          />
        }
      >
        <Table
          columns={columns}
          data={filteredMovements}
          loading={loading}
          emptyTitle="No hay movimientos registrados"
          emptyDescription="Cuando registres entradas, salidas o ajustes, aparecerán aquí."
        />
      </TableContainer>
    </AppLayout>
  );
}

export default InventoryMovementsPage;