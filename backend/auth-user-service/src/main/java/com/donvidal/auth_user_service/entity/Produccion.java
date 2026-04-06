package com.donvidal.auth_user_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "produccion")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Produccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private Product producto;

    @ManyToOne(optional = false)
    @JoinColumn(name = "receta_id", nullable = false)
    private Receta receta;

    @Column(name = "fecha_produccion", nullable = false)
    private LocalDate fechaProduccion;

    @Column(name = "cantidad_producida", nullable = false, precision = 12, scale = 2)
    private BigDecimal cantidadProducida;

    @Column(nullable = false, length = 20)
    private String estado; // planificado, en_proceso, completado, cancelado

    @Column(name = "numero_lote", length = 50)
    private String numeroLote;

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

    @OneToMany(mappedBy = "produccion", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetalleProduccion> detalles;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        this.creadoEn = now;
        this.actualizadoEn = now;

        if (this.activo == null) {
            this.activo = true;
        }

        if (this.fechaProduccion == null) {
            this.fechaProduccion = LocalDate.now();
        }

        if (this.estado == null || this.estado.trim().isEmpty()) {
            this.estado = "completado";
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }
}