package com.donvidal.auth_user_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class UpdateRecetaRequest {

    @NotNull(message = "El producto es obligatorio")
    private Long productoId;

    @NotBlank(message = "El nombre de la receta es obligatorio")
    @Size(max = 150, message = "El nombre no debe exceder 150 caracteres")
    private String nombre;

    private String descripcion;

    @NotNull(message = "El rendimiento estimado es obligatorio")
    @DecimalMin(value = "0.01", inclusive = true, message = "El rendimiento estimado debe ser mayor a 0")
    private BigDecimal rendimientoEstimado;

    private Integer tiempoPreparacionMin;
    private Integer tiempoHorneadoMin;

    @Valid
    @NotNull(message = "Los detalles de la receta son obligatorios")
    private List<DetalleRecetaRequest> detalles;

    private Boolean activo;
}