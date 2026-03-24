import { useEffect, useState } from "react";
import Modal from "../../components/common/Modal";
import PageHeader from "../../components/common/PageHeader";
import ProductForm from "./ProductForm";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
} from "../../services/productService";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleNew = () => {
    setSelectedProduct(null);
    setOpenModal(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setOpenModal(true);
  };

  const handleSave = async (formData) => {
    try {
      if (selectedProduct?.id) {
        await updateProduct(selectedProduct.id, formData);
      } else {
        await createProduct(formData);
      }

      setOpenModal(false);
      setSelectedProduct(null);
      await loadProducts();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar el producto");
    }
  };

  const handleDelete = async (product) => {
    const ok = window.confirm(`¿Deseas dar de baja el producto ${product.nombre}?`);
    if (!ok) return;

    try {
      await deleteProduct(product.id);
      await loadProducts();
    } catch (error) {
      console.error(error);
      alert("No se pudo dar de baja el producto");
    }
  };

  const handleRestore = async (product) => {
    try {
      await restoreProduct(product.id);
      await loadProducts();
    } catch (error) {
      console.error(error);
      alert("No se pudo restaurar el producto");
    }
  };

  return (
    <div>
      <PageHeader
        title="Productos"
        buttonText="Nuevo producto"
        onClick={handleNew}
      />

      <div className="rounded-2xl bg-white p-6 shadow">
        {loading ? (
          <p>Cargando productos...</p>
        ) : products.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3">{product.nombre}</td>
                    <td className="px-4 py-3">{product.descripcion}</td>
                    <td className="px-4 py-3">{product.precio}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3">{product.categoria}</td>
                    <td className="px-4 py-3">
                      {product.activo ? "Activo" : "Inactivo"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="rounded-lg bg-blue-500 px-3 py-1 text-white"
                        >
                          Editar
                        </button>

                        {product.activo ? (
                          <button
                            onClick={() => handleDelete(product)}
                            className="rounded-lg bg-red-500 px-3 py-1 text-white"
                          >
                            Baja
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRestore(product)}
                            className="rounded-lg bg-green-500 px-3 py-1 text-white"
                          >
                            Reactivar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={openModal}
        title={selectedProduct ? "Editar producto" : "Nuevo producto"}
        onClose={() => setOpenModal(false)}
      >
        <ProductForm
          initialData={selectedProduct}
          onSubmit={handleSave}
          onClose={() => setOpenModal(false)}
        />
      </Modal>
    </div>
  );
}

export default ProductsPage;