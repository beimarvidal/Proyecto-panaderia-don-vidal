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
public class CompraResponse {
    private Long id;
    private Long proveedorId;
    private String nombreProveedor;
    private LocalDate fechaCompra;
    private BigDecimal total;
    private String estado;
    private String observaciones;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
    private List<DetalleCompraResponse> detalles;
}