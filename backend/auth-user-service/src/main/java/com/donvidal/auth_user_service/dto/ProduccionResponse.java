package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
@Builder
public class ProduccionResponse {
    private Long id;
    private Long productoId;
    private String nombreProducto;
    private Long recetaId;
    private String nombreReceta;
    private LocalDate fechaProduccion;
    private BigDecimal cantidadProducida;
    private String estado;
    private String observaciones;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
    private List<DetalleProduccionResponse> detalles;
    private String numeroLote;
}