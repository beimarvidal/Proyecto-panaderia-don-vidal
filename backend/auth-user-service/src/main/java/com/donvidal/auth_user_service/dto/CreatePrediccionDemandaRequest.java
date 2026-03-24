package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreatePrediccionDemandaRequest {

    @NotNull(message = "El producto es obligatorio")
    private Long productoId;

    private LocalDate fechaPrediccion;

    @NotNull(message = "La fecha objetivo es obligatoria")
    private LocalDate fechaObjetivo;

    @NotNull(message = "La demanda estimada es obligatoria")
    @DecimalMin(value = "0.0", inclusive = true, message = "La demanda estimada no puede ser negativa")
    private BigDecimal demandaEstimada;

    @NotBlank(message = "El modelo usado es obligatorio")
    @Size(max = 100, message = "El modelo usado no debe exceder 100 caracteres")
    private String modeloUsado;

    @DecimalMin(value = "0.0", inclusive = true, message = "El margen de error no puede ser negativo")
    private BigDecimal margenError;
}