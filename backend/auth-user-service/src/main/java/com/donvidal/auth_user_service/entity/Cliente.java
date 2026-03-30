package com.donvidal.auth_user_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "clientes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Datos personales
    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 100)
    private String apellido;

    @Column(length = 150, unique = true)
    private String correo;

    @Column(length = 20)
    private String telefono;

    @Column(length = 200)
    private String direccion;

    // Documento
    @Column(name = "tipo_documento", nullable = false, length = 10)
    private String tipoDocumento; // CI o NIT

    @Column(name = "numero_documento", nullable = false, length = 30, unique = true)
    private String numeroDocumento;

    // Ubicación
    @Column(length = 100)
    private String zona;

    @Column(name = "referencia_direccion", length = 255)
    private String referenciaDireccion;

    // Tipo de cliente
    @Column(nullable = false, length = 20)
    private String tipo; // individual, negocio, mayorista

    @Column(nullable = false)
    private Boolean activo;

    // Observaciones
    @Column(length = 255)
    private String observaciones;

    // Datos de negocio
    @Column(name = "fecha_registro", nullable = false)
    private LocalDate fechaRegistro;

    @Column(name = "ultima_compra")
    private LocalDate ultimaCompra;

    @Column(name = "total_compras", nullable = false)
    private Integer totalCompras;

    @Column(name = "total_gastado", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalGastado;

    // Baja lógica
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(name = "motivo_baja", length = 255)
    private String motivoBaja;

    // Auditoría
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

        if (this.tipo == null || this.tipo.trim().isEmpty()) {
            this.tipo = "frecuente";
        }

        if (this.tipoDocumento == null || this.tipoDocumento.trim().isEmpty()) {
            this.tipoDocumento = "CI";
        }

        if (this.fechaRegistro == null) {
            this.fechaRegistro = LocalDate.now();
        }

        if (this.totalCompras == null) {
            this.totalCompras = 0;
        }

        if (this.totalGastado == null) {
            this.totalGastado = BigDecimal.ZERO;
        }
    }

    @PreUpdate
    public void preUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }
}