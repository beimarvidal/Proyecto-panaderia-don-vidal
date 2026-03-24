package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.DetalleVenta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DetalleVentaRepository extends JpaRepository<DetalleVenta, Long> {

@Query("""
    SELECT d.producto.id, d.producto.nombre, SUM(d.cantidad), SUM(d.subtotal)
    FROM DetalleVenta d
    WHERE d.venta.activo = true
      AND d.venta.fechaVenta BETWEEN :inicio AND :fin
    GROUP BY d.producto.id, d.producto.nombre
    ORDER BY SUM(d.cantidad) DESC
""")
List<Object[]> findProductosMasVendidos(@Param("inicio") java.time.LocalDateTime inicio,
                                        @Param("fin") java.time.LocalDateTime fin);
}
