package com.donvidal.auth_user_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@Getter
@Setter
public class CreateVentaRequest {

    private Long clienteId;

    @Size(max = 30, message = "El método de pago no debe exceder 30 caracteres")
    private String metodoPago;

    @Pattern(
            regexp = "^(pendiente|pagado|entregado|cancelado)$",
            message = "El estado debe ser: pendiente, pagado, entregado o cancelado"
    )
    private String estado;

    @Size(max = 1000, message = "Las observaciones no deben exceder 1000 caracteres")
    private String observaciones;

@Valid
@NotNull(message = "Los detalles son obligatorios")
private List<DetalleVentaRequest> detalles;
}