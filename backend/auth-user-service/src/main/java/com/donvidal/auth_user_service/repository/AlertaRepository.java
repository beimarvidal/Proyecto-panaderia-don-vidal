package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Alerta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertaRepository extends JpaRepository<Alerta, Long> {

    List<Alerta> findByActivoTrue();

    List<Alerta> findByActivoFalse();

    List<Alerta> findAllByOrderByIdDesc();

    List<Alerta> findByAtendidaFalseAndActivoTrue();

    boolean existsByTipoAlertaAndReferenciaIdAndReferenciaTablaAndAtendidaFalseAndActivoTrue(
            String tipoAlerta,
            Long referenciaId,
            String referenciaTabla
    );

    List<Alerta> findByTipoAlertaAndReferenciaIdAndReferenciaTablaAndAtendidaFalseAndActivoTrue(
            String tipoAlerta,
            Long referenciaId,
            String referenciaTabla
    );
}