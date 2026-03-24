package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateProductRequest {

    @Size(min = 1, max = 120, message = "El nombre debe tener entre 1 y 120 caracteres")
    private String nombre;

    private String descripcion;

    @DecimalMin(value = "0.0", inclusive = false, message = "El precio debe ser mayor a 0")
    private BigDecimal precio;

    @DecimalMin(value = "0", inclusive = true, message = "El stock no puede ser negativo")
    private Integer stock;

    @Size(max = 80, message = "La categoría no debe exceder 80 caracteres")
    private String categoria;

    private Boolean activo;
}