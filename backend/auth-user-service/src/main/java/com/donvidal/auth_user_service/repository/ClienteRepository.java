package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    boolean existsByCorreo(String correo);

    boolean existsByCorreoAndIdNot(String correo, Long id);

    List<Cliente> findByActivoTrue();

    List<Cliente> findByActivoFalse();

    List<Cliente> findAllByOrderByIdDesc();
}