package com.donvidal.auth_user_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "predicciones_demanda")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrediccionDemanda {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private Product producto;

    @Column(name = "fecha_prediccion", nullable = false)
    private LocalDate fechaPrediccion;

    @Column(name = "fecha_objetivo", nullable = false)
    private LocalDate fechaObjetivo;

    @Column(name = "demanda_estimada", nullable = false, precision = 12, scale = 2)
    private BigDecimal demandaEstimada;

    @Column(name = "modelo_usado", nullable = false, length = 100)
    private String modeloUsado;

    @Column(name = "margen_error", precision = 10, scale = 2)
    private BigDecimal margenError;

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

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        this.creadoEn = now;
        this.actualizadoEn = now;

        if (this.activo == null) {
            this.activo = true;
        }

        if (this.fechaPrediccion == null) {
            this.fechaPrediccion = LocalDate.now();
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }
}