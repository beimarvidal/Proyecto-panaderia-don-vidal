package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

@Getter
@AllArgsConstructor
@Builder
public class UserResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String username;
    private String email;
    private String telefono;
    private String direccion;
    private LocalDate fechaNacimiento;
    private Boolean activo;
    private LocalDateTime deletedAt;
    private String motivoBaja;
    private Set<String> roles;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}