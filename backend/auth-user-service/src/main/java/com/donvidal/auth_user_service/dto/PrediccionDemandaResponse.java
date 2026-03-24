package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class PrediccionDemandaResponse {
    private Long id;
    private Long productoId;
    private String nombreProducto;
    private LocalDate fechaPrediccion;
    private LocalDate fechaObjetivo;
    private BigDecimal demandaEstimada;
    private String modeloUsado;
    private BigDecimal margenError;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
}