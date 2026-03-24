package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
@Builder
public class ReporteProductoMasVendidoResponse {
    private Long productoId;
    private String nombreProducto;
    private BigDecimal totalCantidadVendida;
    private BigDecimal totalIngresos;
}