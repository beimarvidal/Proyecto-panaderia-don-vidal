package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.MateriaPrima;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MateriaPrimaRepository extends JpaRepository<MateriaPrima, Long> {

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    boolean existsByNombre(String nombre);

    boolean existsByNombreAndIdNot(String nombre, Long id);

    List<MateriaPrima> findByActivoTrue();

    List<MateriaPrima> findByActivoFalse();

    List<MateriaPrima> findAllByOrderByIdDesc();
}