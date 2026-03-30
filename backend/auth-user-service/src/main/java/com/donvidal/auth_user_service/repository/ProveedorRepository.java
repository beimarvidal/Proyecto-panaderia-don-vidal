package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Proveedor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProveedorRepository extends JpaRepository<Proveedor, Long> {

    boolean existsByCorreo(String correo);

    boolean existsByCorreoAndIdNot(String correo, Long id);

    boolean existsByNit(String nit);

    boolean existsByNitAndIdNot(String nit, Long id);

    List<Proveedor> findByActivoTrue();

    List<Proveedor> findByActivoFalse();

    List<Proveedor> findAllByOrderByIdDesc();
}