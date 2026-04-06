package com.donvidal.auth_user_service.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class ProveedorResponse {

    private Long id;
    private String nombre;
    private String correo;
    private String telefono;
    private String direccion;
    private String contacto;
    private String nit;
    private String categoria;
    private String ciudad;
    private String sitioWeb;
    private String observaciones;
    private Integer plazoEntregaDias;
    private LocalDate fechaUltimaCompra;
    private Short calificacion;
    private String condicionPago;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
}