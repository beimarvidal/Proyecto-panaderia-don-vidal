package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
@Builder
public class RecetaResponse {
    private Long id;
    private Long productoId;
    private String nombreProducto;
    private String nombre;
    private String descripcion;
    private BigDecimal rendimientoEstimado;
    private Integer tiempoPreparacionMin;
    private Integer tiempoHorneadoMin;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
    private List<DetalleRecetaResponse> detalles;
}