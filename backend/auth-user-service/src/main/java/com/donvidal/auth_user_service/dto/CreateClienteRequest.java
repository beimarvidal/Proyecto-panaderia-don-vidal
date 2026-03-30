package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateClienteRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no debe exceder 100 caracteres")
    private String nombre;

    @NotBlank(message = "El apellido es obligatorio")
    @Size(max = 100, message = "El apellido no debe exceder 100 caracteres")
    private String apellido;

    @Email(message = "El correo no es válido")
    @Size(max = 150, message = "El correo no debe exceder 150 caracteres")
    private String correo;

    @Size(max = 20, message = "El teléfono no debe exceder 20 caracteres")
    private String telefono;

    @Size(max = 200, message = "La dirección no debe exceder 200 caracteres")
    private String direccion;

    @NotBlank(message = "El tipo de documento es obligatorio")
    @Pattern(regexp = "^(CI|NIT)$", message = "El tipo de documento debe ser CI o NIT")
    private String tipoDocumento;

    @NotBlank(message = "El número de documento es obligatorio")
    @Size(max = 30, message = "El número de documento no debe exceder 30 caracteres")
    private String numeroDocumento;

    @Size(max = 100, message = "La zona no debe exceder 100 caracteres")
    private String zona;

    @Size(max = 255, message = "La referencia de dirección no debe exceder 255 caracteres")
    private String referenciaDireccion;

    @NotBlank(message = "El tipo de cliente es obligatorio")
    @Pattern(regexp = "^(frecuente|minorista|mayorista)$", message = "El tipo debe ser: frecuente, minorista o mayorista")
    private String tipo;

    @Size(max = 255, message = "Las observaciones no deben exceder 255 caracteres")
    private String observaciones;
}