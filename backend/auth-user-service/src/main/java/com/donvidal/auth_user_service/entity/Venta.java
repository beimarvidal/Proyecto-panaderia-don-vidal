package com.donvidal.auth_user_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "ventas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "fecha_venta", nullable = false)
    private LocalDateTime fechaVenta;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Column(name = "metodo_pago", length = 30)
    private String metodoPago;

    @Column(nullable = false, length = 20)
    private String estado; // pendiente, pagado, entregado, anulado

    @Column(name = "tipo_venta", nullable = false, length = 20)
    private String tipoVenta;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal descuento;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Column(nullable = false)
    private Boolean activo;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(name = "motivo_baja", length = 255)
    private String motivoBaja;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @Column(name = "actualizado_en", nullable = false)
    private LocalDateTime actualizadoEn;

    @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetalleVenta> detalles;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        this.creadoEn = now;
        this.actualizadoEn = now;

        if (this.activo == null) {
            this.activo = true;
        }

        if (this.fechaVenta == null) {
            this.fechaVenta = LocalDateTime.now();
        }

        if (this.total == null) {
            this.total = BigDecimal.ZERO;
        }

        if (this.descuento == null) {
            this.descuento = BigDecimal.ZERO;
        }

        if (this.estado == null || this.estado.trim().isEmpty()) {
            this.estado = "pendiente";
        }

        if (this.tipoVenta == null || this.tipoVenta.trim().isEmpty()) {
            this.tipoVenta = "mostrador";
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }
}