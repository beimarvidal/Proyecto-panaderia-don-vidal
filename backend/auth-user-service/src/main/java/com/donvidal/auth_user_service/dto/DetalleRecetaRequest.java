package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class DetalleRecetaRequest {

    @NotNull(message = "La materia prima es obligatoria")
    private Long materiaPrimaId;

    @NotNull(message = "La cantidad requerida es obligatoria")
    @DecimalMin(value = "0.01", inclusive = true, message = "La cantidad requerida debe ser mayor a 0")
    private BigDecimal cantidadRequerida;
}