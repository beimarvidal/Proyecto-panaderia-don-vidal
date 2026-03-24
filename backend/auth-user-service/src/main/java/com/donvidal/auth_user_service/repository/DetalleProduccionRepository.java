package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.DetalleProduccion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DetalleProduccionRepository extends JpaRepository<DetalleProduccion, Long> {
}