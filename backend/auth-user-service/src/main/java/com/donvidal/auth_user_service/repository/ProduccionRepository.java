package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Produccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProduccionRepository extends JpaRepository<Produccion, Long> {

    List<Produccion> findByActivoTrue();

    List<Produccion> findByActivoFalse();

    List<Produccion> findAllByOrderByIdDesc();
}