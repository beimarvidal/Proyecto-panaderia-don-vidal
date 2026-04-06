package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class CreateProveedorRequest {

    @NotBlank(message = "El nombre del proveedor es obligatorio")
    @Size(max = 150, message = "El nombre no debe exceder 150 caracteres")
    private String nombre;

    @Email(message = "El correo no es válido")
    @Size(max = 150, message = "El correo no debe exceder 150 caracteres")
    private String correo;

    @Size(max = 20, message = "El teléfono no debe exceder 20 caracteres")
    private String telefono;

    @Size(max = 200, message = "La dirección no debe exceder 200 caracteres")
    private String direccion;

    @Size(max = 150, message = "El contacto no debe exceder 150 caracteres")
    private String contacto;

    @Size(max = 30, message = "El NIT no debe exceder 30 caracteres")
    private String nit;

    @Size(max = 100, message = "La categoría no debe exceder 100 caracteres")
    private String categoria;

    @Size(max = 150, message = "La ciudad no debe exceder 150 caracteres")
    private String ciudad;

    @Size(max = 200, message = "El sitio web no debe exceder 200 caracteres")
    private String sitioWeb;

    @Size(max = 500, message = "Las observaciones no deben exceder 500 caracteres")
    private String observaciones;

    @Min(value = 0, message = "El plazo de entrega no puede ser negativo")
    private Integer plazoEntregaDias;

    private LocalDate fechaUltimaCompra;

    @Min(value = 1, message = "La calificación mínima es 1")
    @Max(value = 5, message = "La calificación máxima es 5")
    private Integer calificacion;

    @Size(max = 50, message = "La condición de pago no debe exceder 50 caracteres")
    private String condicionPago;
}