import { useEffect, useState } from "react";
import Modal from "../../components/common/Modal";
import PageHeader from "../../components/common/PageHeader";
import UserForm from "./UserForm";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  restoreUser,
  getRoles,
} from "../../services/userService";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [rolesOptions, setRolesOptions] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await getRoles();
      setRolesOptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const handleNew = () => {
    setSelectedUser(null);
    setOpenModal(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setOpenModal(true);
  };

  const handleSave = async (formData) => {
    try {
      if (selectedUser?.id) {
        await updateUser(selectedUser.id, formData);
      } else {
        await createUser(formData);
      }

      setOpenModal(false);
      setSelectedUser(null);
      await loadUsers();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar el usuario");
    }
  };

  const handleDelete = async (user) => {
    const ok = window.confirm(`¿Deseas dar de baja a ${user.nombre} ${user.apellido}?`);
    if (!ok) return;

    try {
      await deleteUser(user.id);
      await loadUsers();
    } catch (error) {
      console.error(error);
      alert("No se pudo dar de baja el usuario");
    }
  };

  const handleRestore = async (user) => {
    try {
      await restoreUser(user.id);
      await loadUsers();
    } catch (error) {
      console.error(error);
      alert("No se pudo restaurar el usuario");
    }
  };

  return (
    <div>
      <PageHeader
        title="Usuarios"
        buttonText="Nuevo usuario"
        onClick={handleNew}
      />

      <div className="rounded-2xl bg-white p-6 shadow">
        {loading ? (
          <p>Cargando usuarios...</p>
        ) : users.length === 0 ? (
          <p>No hay usuarios registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Apellido</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Roles</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3">{user.nombre}</td>
                    <td className="px-4 py-3">{user.apellido}</td>
                    <td className="px-4 py-3">{user.username}</td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.telefono}</td>
                    <td className="px-4 py-3">
                      {user.roles ? Array.from(user.roles).join(", ") : ""}
                    </td>
                    <td className="px-4 py-3">
                      {user.activo ? "Activo" : "Inactivo"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="rounded-lg bg-blue-500 px-3 py-1 text-white"
                        >
                          Editar
                        </button>

                        {user.activo ? (
                          <button
                            onClick={() => handleDelete(user)}
                            className="rounded-lg bg-red-500 px-3 py-1 text-white"
                          >
                            Baja
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRestore(user)}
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
        title={selectedUser ? "Editar usuario" : "Nuevo usuario"}
        onClose={() => setOpenModal(false)}
      >
        <UserForm
          initialData={selectedUser}
          onSubmit={handleSave}
          onClose={() => setOpenModal(false)}
          rolesOptions={rolesOptions}
        />
      </Modal>
    </div>
  );
}

export default UsersPage;