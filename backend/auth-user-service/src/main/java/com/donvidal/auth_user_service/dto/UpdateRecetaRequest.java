package com.donvidal.auth_user_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class UpdateRecetaRequest {

    private Long productoId;

    @Size(min = 1, max = 150, message = "El nombre debe tener entre 1 y 150 caracteres")
    private String nombre;

    private String descripcion;

    @DecimalMin(value = "0.01", inclusive = true, message = "El rendimiento estimado debe ser mayor a 0")
    private BigDecimal rendimientoEstimado;

    private Boolean activo;

    @Valid
    @NotNull(message = "Los detalles de la receta son obligatorios")
    private List<DetalleRecetaRequest> detalles;
}