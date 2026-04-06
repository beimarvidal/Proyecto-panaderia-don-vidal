package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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

    @Size(max = 30, message = "La unidad de medida no debe exceder 30 caracteres")
    private String unidadMedida;
}