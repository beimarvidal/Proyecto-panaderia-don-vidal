package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {

    List<Venta> findByActivoTrue();

    List<Venta> findByActivoFalse();

    List<Venta> findAllByOrderByIdDesc();

    List<Venta> findByFechaVentaBetweenAndActivoTrueOrderByFechaVentaDesc(LocalDateTime inicio, LocalDateTime fin);
}