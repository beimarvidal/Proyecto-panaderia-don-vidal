package com.donvidal.auth_user_service.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CreateMovimientoInventarioRequest {

    private Long materiaPrimaId;
    private String tipoMovimiento; // entrada, salida, ajuste
    private BigDecimal cantidad;
    private String motivo;
    private Long referenciaId;
    private String observaciones;

    // Solo para ajuste
    private BigDecimal nuevoStock;
}