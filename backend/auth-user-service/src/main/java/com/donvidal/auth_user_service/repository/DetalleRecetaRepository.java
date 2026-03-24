package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.DetalleReceta;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DetalleRecetaRepository extends JpaRepository<DetalleReceta, Long> {
}