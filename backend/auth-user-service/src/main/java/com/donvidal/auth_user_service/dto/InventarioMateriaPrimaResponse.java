package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class InventarioMateriaPrimaResponse {

    private Long id;
    private Long materiaPrimaId;
    private String codigo;
    private String nombre;
    private String unidadMedida;

    private BigDecimal cantidadDisponible;
    private BigDecimal stockMinimo;
    private Boolean activo;

    private LocalDateTime ultimaActualizacion;
}