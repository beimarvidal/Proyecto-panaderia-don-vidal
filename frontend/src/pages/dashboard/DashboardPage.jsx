function DashboardPage() {
  return (
    <div>
      <h2 className="mb-6 text-3xl font-bold">Dashboard</h2>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-sm text-slate-500">Ventas del día</h3>
          <p className="mt-2 text-2xl font-bold">Bs. 0.00</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-sm text-slate-500">Producción</h3>
          <p className="mt-2 text-2xl font-bold">0</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-sm text-slate-500">Usuarios activos</h3>
          <p className="mt-2 text-2xl font-bold">0</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow">
          <h3 className="text-sm text-slate-500">Productos</h3>
          <p className="mt-2 text-2xl font-bold">0</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow">
        <p className="text-slate-600">
          Aquí luego pondrás gráficos y reportes generales del sistema.
        </p>
      </div>
    </div>
  );
}

export default DashboardPage;