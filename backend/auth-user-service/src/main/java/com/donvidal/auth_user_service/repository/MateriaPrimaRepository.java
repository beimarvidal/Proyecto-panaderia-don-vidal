package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.MateriaPrima;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MateriaPrimaRepository extends JpaRepository<MateriaPrima, Long> {

    List<MateriaPrima> findByActivoTrue();

    List<MateriaPrima> findByActivoFalse();

    List<MateriaPrima> findAllByOrderByIdDesc();

    Optional<MateriaPrima> findByCodigo(String codigo);

    Optional<MateriaPrima> findByNombre(String nombre);

    boolean existsByCodigo(String codigo);

    boolean existsByNombre(String nombre);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    boolean existsByNombreAndIdNot(String nombre, Long id);
}