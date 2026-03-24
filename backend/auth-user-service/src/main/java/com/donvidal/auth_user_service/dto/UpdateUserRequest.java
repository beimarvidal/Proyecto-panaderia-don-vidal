package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Set;

@Getter
@Setter
public class UpdateUserRequest {

    @Size(min = 1, max = 80, message = "El nombre debe tener entre 1 y 80 caracteres")
    private String nombre;

    @Size(min = 1, max = 80, message = "El apellido debe tener entre 1 y 80 caracteres")
    private String apellido;

    @Size(min = 3, max = 50, message = "El username debe tener entre 3 y 50 caracteres")
    private String username;

    @Email(message = "El email no es válido")
    @Size(max = 120, message = "El email no debe exceder 120 caracteres")
    private String email;

    @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;

    @Size(max = 20, message = "El teléfono no debe exceder 20 caracteres")
    private String telefono;

    @Size(max = 200, message = "La dirección no debe exceder 200 caracteres")
    private String direccion;

    @Past(message = "La fecha de nacimiento debe ser anterior a hoy")
    private LocalDate fechaNacimiento;

    private Boolean activo;
    private Set<String> roles;
}