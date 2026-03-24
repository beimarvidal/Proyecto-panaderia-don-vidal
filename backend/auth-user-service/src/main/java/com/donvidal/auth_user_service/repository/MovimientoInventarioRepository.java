package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.MateriaPrima;
import com.donvidal.auth_user_service.entity.MovimientoInventario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {

    List<MovimientoInventario> findAllByOrderByIdDesc();

    List<MovimientoInventario> findByMateriaPrimaOrderByIdDesc(MateriaPrima materiaPrima);

    List<MovimientoInventario> findByTipoMovimientoOrderByIdDesc(String tipoMovimiento);
}