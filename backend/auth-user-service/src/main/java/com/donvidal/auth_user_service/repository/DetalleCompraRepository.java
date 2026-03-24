package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.DetalleCompra;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DetalleCompraRepository extends JpaRepository<DetalleCompra, Long> {
}