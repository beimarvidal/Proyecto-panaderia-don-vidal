package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
@Builder
public class ReporteComprasPorFechaResponse {
    private Long compraId;
    private LocalDate fechaCompra;
    private String proveedor;
    private BigDecimal total;
    private String estado;
}