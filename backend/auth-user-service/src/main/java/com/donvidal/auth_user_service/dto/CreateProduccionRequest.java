package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateProduccionRequest {

    @NotNull(message = "El producto es obligatorio")
    private Long productoId;

    @NotNull(message = "La receta es obligatoria")
    private Long recetaId;

    @NotNull(message = "La cantidad producida es obligatoria")
    @DecimalMin(value = "0.01", inclusive = true, message = "La cantidad producida debe ser mayor a 0")
    private BigDecimal cantidadProducida;

    private LocalDate fechaProduccion;

    @Size(max = 1000, message = "Las observaciones no deben exceder 1000 caracteres")
    private String observaciones;

    @Size(max = 50, message = "El número de lote no debe exceder 50 caracteres")
    private String numeroLote;
}