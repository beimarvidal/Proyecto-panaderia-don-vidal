function TableContainer({ children, title, subtitle, actions }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-md ring-1 ring-slate-200">
      {(title || subtitle || actions) && (
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            {title ? (
              <h3 className="text-lg font-bold text-[#1E3A5F]">{title}</h3>
            ) : null}
            {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
          </div>
          {actions ? <div>{actions}</div> : null}
        </div>
      )}

      {children}
    </div>
  );
}

export default TableContainer;