package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
@Builder
public class DetalleCompraResponse {
    private Long id;
    private Long materiaPrimaId;
    private String codigoMateriaPrima;
    private String nombreMateriaPrima;
    private BigDecimal cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal subtotal;
}