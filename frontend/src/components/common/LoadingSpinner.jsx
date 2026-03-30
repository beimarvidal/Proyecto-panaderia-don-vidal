function LoadingSpinner({ text = "Cargando información..." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-14 shadow-sm">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-[#1E3A5F]" />
      <p className="mt-4 text-sm font-medium text-slate-500">{text}</p>
    </div>
  );
}

export default LoadingSpinner;