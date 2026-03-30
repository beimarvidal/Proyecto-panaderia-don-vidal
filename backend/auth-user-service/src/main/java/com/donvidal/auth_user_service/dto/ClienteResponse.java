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
public class ClienteResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String correo;
    private String telefono;
    private String direccion;

    private String tipoDocumento;
    private String numeroDocumento;

    private String zona;
    private String referenciaDireccion;

    private String tipo;
    private Boolean activo;
    private String observaciones;

    private LocalDate fechaRegistro;
    private LocalDate ultimaCompra;
    private Integer totalCompras;
    private BigDecimal totalGastado;

    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
}