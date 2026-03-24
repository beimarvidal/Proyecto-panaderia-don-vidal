package com.donvidal.auth_user_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class CreateCompraRequest {

    @NotNull(message = "El proveedor es obligatorio")
    private Long proveedorId;

    private LocalDate fechaCompra;

    @Pattern(
            regexp = "^(pendiente|recibido|cancelado)$",
            message = "El estado debe ser: pendiente, recibido o cancelado"
    )
    private String estado;

    @Size(max = 1000, message = "Las observaciones no deben exceder 1000 caracteres")
    private String observaciones;

    @Valid
    @NotNull(message = "Los detalles son obligatorios")
    private List<DetalleCompraRequest> detalles;
}