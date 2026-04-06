package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CreateProductRequest {

    @NotBlank(message = "El nombre del producto es obligatorio")
    @Size(max = 120, message = "El nombre no debe exceder 120 caracteres")
    private String nombre;

    private String descripcion;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.0", inclusive = false, message = "El precio debe ser mayor a 0")
    private BigDecimal precio;

    @NotNull(message = "El stock es obligatorio")
    @DecimalMin(value = "0", inclusive = true, message = "El stock no puede ser negativo")
    private Integer stock;

    @Size(max = 80, message = "La categoría no debe exceder 80 caracteres")
    private String categoria;

    private Boolean activo;

    // NUEVOS CAMPOS
    @Size(max = 40, message = "El código no debe exceder 40 caracteres")
    private String codigo;

    @Size(max = 30, message = "La unidad de medida no debe exceder 30 caracteres")
    private String unidadMedida;

    @DecimalMin(value = "0.0", inclusive = true, message = "El costo estimado no puede ser negativo")
    private BigDecimal costoEstimado;

    @DecimalMin(value = "0", inclusive = true, message = "El stock mínimo no puede ser negativo")
    private Integer stockMinimo;

    @Size(max = 1000, message = "Las observaciones no deben exceder 1000 caracteres")
    private String observaciones;

    @Size(max = 80)
    private String subcategoria;
}