package com.donvidal.auth_user_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "movimientos_inventario")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "materia_prima_id", nullable = false)
    private MateriaPrima materiaPrima;

    @Column(name = "tipo_movimiento", nullable = false, length = 20)
    private String tipoMovimiento; // entrada, salida, ajuste

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal cantidad;

    @Column(length = 100)
    private String motivo;

    @Column(name = "referencia_id")
    private Long referenciaId;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Column(name = "stock_anterior", nullable = false, precision = 12, scale = 2)
    private BigDecimal stockAnterior;

    @Column(name = "stock_nuevo", nullable = false, precision = 12, scale = 2)
    private BigDecimal stockNuevo;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @PrePersist
    public void prePersist() {
        this.creadoEn = LocalDateTime.now();
    }
}