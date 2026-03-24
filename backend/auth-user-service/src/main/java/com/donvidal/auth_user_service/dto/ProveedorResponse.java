package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Builder
public class ProveedorResponse {
    private Long id;
    private String nombre;
    private String correo;
    private String telefono;
    private String direccion;
    private String contacto;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private LocalDateTime creadoEn;
    private LocalDateTime actualizadoEn;
}