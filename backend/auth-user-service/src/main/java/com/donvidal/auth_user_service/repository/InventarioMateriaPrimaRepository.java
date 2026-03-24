package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.MateriaPrima;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface InventarioMateriaPrimaRepository extends JpaRepository<InventarioMateriaPrima, Long> {

    Optional<InventarioMateriaPrima> findByMateriaPrima(MateriaPrima materiaPrima);

    boolean existsByMateriaPrima(MateriaPrima materiaPrima);

    @Query("""
                SELECT i
                FROM InventarioMateriaPrima i
                WHERE i.materiaPrima.activo = true
                  AND i.cantidadDisponible <= i.materiaPrima.stockMinimo
                ORDER BY i.cantidadDisponible ASC
            """)
    List<InventarioMateriaPrima> findStockBajo();
}