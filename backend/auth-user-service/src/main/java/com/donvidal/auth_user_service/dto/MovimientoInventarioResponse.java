package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class MovimientoInventarioResponse {

    private Long id;

    private Long materiaPrimaId;
    private String codigoMateriaPrima;
    private String nombreMateriaPrima;
    private String unidadMedida;

    private String tipoMovimiento;
    private BigDecimal cantidad;
    private String motivo;
    private Long referenciaId;
    private String observaciones;

    private BigDecimal stockAnterior;
    private BigDecimal stockNuevo;

    private LocalDateTime creadoEn;
}
