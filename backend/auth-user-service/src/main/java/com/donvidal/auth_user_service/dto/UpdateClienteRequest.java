package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateClienteRequest {

    @Size(min = 1, max = 100, message = "El nombre debe tener entre 1 y 100 caracteres")
    private String nombre;

    @Size(min = 1, max = 100, message = "El apellido debe tener entre 1 y 100 caracteres")
    private String apellido;

    @Email(message = "El correo no es válido")
    @Size(max = 150, message = "El correo no debe exceder 150 caracteres")
    private String correo;

    @Size(max = 20, message = "El teléfono no debe exceder 20 caracteres")
    private String telefono;

    @Size(max = 200, message = "La dirección no debe exceder 200 caracteres")
    private String direccion;

    @Pattern(regexp = "^(CI|NIT)$", message = "El tipo de documento debe ser CI o NIT")
    private String tipoDocumento;

    @Size(min = 1, max = 30, message = "El número de documento debe tener entre 1 y 30 caracteres")
    private String numeroDocumento;

    @Size(max = 100, message = "La zona no debe exceder 100 caracteres")
    private String zona;

    @Size(max = 255, message = "La referencia de dirección no debe exceder 255 caracteres")
    private String referenciaDireccion;

    @Pattern(regexp = "^(frecuente|minorista|mayorista)$", message = "El tipo debe ser: frecuente, minorista o mayorista")
    private String tipo;

    @Size(max = 255, message = "Las observaciones no deben exceder 255 caracteres")
    private String observaciones;

    private Boolean activo;
}