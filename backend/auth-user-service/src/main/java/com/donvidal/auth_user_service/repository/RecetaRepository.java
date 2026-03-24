package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Receta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecetaRepository extends JpaRepository<Receta, Long> {

    List<Receta> findByActivoTrue();

    List<Receta> findByActivoFalse();

    List<Receta> findAllByOrderByIdDesc();
}