package com.donvidal.auth_user_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateMateriaPrimaRequest {

    @Size(min = 1, max = 50, message = "El código debe tener entre 1 y 50 caracteres")
    private String codigo;

    @Size(min = 1, max = 120, message = "El nombre debe tener entre 1 y 120 caracteres")
    private String nombre;

    private String descripcion;

    @Size(min = 1, max = 30, message = "La unidad de medida debe tener entre 1 y 30 caracteres")
    private String unidadMedida;

    @DecimalMin(value = "0.0", inclusive = true, message = "El precio unitario no puede ser negativo")
    private BigDecimal precioUnitario;

    @DecimalMin(value = "0.0", inclusive = true, message = "El stock mínimo no puede ser negativo")
    private BigDecimal stockMinimo;

    private Long proveedorId;

    private Boolean activo;
}