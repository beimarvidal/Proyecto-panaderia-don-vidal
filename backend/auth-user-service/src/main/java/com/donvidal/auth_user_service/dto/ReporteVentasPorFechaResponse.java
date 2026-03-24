package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class ReporteVentasPorFechaResponse {
    private Long ventaId;
    private LocalDateTime fechaVenta;
    private String cliente;
    private BigDecimal total;
    private String metodoPago;
    private String estado;
}