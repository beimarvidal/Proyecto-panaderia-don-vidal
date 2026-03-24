function PageHeader({ title, buttonText, onClick }) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h2 className="text-3xl font-bold">{title}</h2>

      {buttonText && (
        <button
          onClick={onClick}
          className="rounded-lg bg-amber-500 px-4 py-2 text-white hover:bg-amber-600"
        >
          {buttonText}
        </button>
      )}
    </div>
  );
}

export default PageHeader;