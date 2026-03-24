package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Compra;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.time.LocalDateTime;

public interface CompraRepository extends JpaRepository<Compra, Long> {

    List<Compra> findByActivoTrue();
    List<Compra> findByActivoFalse();
    List<Compra> findAllByOrderByIdDesc();
    List<Compra> findByFechaCompraBetweenAndActivoTrueOrderByFechaCompraDesc(LocalDate inicio, LocalDate fin);
}