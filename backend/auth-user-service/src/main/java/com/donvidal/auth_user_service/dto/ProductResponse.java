package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class ProductResponse {

    private Long id;
    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private Integer stock;
    private String categoria;
    private Boolean activo;

    // NUEVOS CAMPOS
    private String codigo;
    private String unidadMedida;
    private BigDecimal costoEstimado;
    private Integer stockMinimo;
    private String observaciones;

    // BAJA LÓGICA / AUDITORÍA
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private String subcategoria;
}