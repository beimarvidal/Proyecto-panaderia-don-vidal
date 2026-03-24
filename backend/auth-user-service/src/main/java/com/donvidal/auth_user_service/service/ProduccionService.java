package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.entity.*;
import com.donvidal.auth_user_service.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProduccionService {

    private final ProduccionRepository produccionRepository;
    private final DetalleProduccionRepository detalleProduccionRepository;
    private final ProductRepository productRepository;
    private final RecetaRepository recetaRepository;
    private final InventarioMateriaPrimaRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;

    public List<ProduccionResponse> getActiveProducciones() {
        return produccionRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProduccionResponse> getInactiveProducciones() {
        return produccionRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProduccionResponse> getAllProducciones() {
        return produccionRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ProduccionResponse getProduccionById(Long id) {
        Produccion produccion = produccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producción no encontrada"));
        return mapToResponse(produccion);
    }

    @Transactional
    public ProduccionResponse createProduccion(CreateProduccionRequest request) {
        validateCreate(request);

        Product producto = productRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        Receta receta = recetaRepository.findById(request.getRecetaId())
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        if (!receta.getProducto().getId().equals(producto.getId())) {
            throw new RuntimeException("La receta no pertenece al producto seleccionado");
        }

        if (!Boolean.TRUE.equals(receta.getActivo())) {
            throw new RuntimeException("La receta está inactiva");
        }

        BigDecimal factor = request.getCantidadProducida()
                .divide(receta.getRendimientoEstimado(), 6, java.math.RoundingMode.HALF_UP);

        Produccion produccion = Produccion.builder()
                .producto(producto)
                .receta(receta)
                .fechaProduccion(request.getFechaProduccion())
                .cantidadProducida(request.getCantidadProducida())
                .estado("completado")
                .observaciones(normalizeNullable(request.getObservaciones()))
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .detalles(new ArrayList<>())
                .build();

        produccion = produccionRepository.save(produccion);

        List<DetalleProduccion> detallesGuardados = new ArrayList<>();

        for (DetalleReceta detalleReceta : receta.getDetalles()) {
            InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(detalleReceta.getMateriaPrima())
                    .orElseThrow(() -> new RuntimeException(
                            "No existe inventario para la materia prima: " + detalleReceta.getMateriaPrima().getNombre()
                    ));

            BigDecimal cantidadUsada = detalleReceta.getCantidadRequerida()
                    .multiply(factor)
                    .setScale(2, java.math.RoundingMode.HALF_UP);

            BigDecimal stockActual = inventario.getCantidadDisponible();
            BigDecimal stockNuevo = stockActual.subtract(cantidadUsada);

            if (stockNuevo.compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Stock insuficiente para la materia prima: " + detalleReceta.getMateriaPrima().getNombre());
            }

            inventario.setCantidadDisponible(stockNuevo);
            inventarioRepository.save(inventario);

            DetalleProduccion detalle = DetalleProduccion.builder()
                    .produccion(produccion)
                    .materiaPrima(detalleReceta.getMateriaPrima())
                    .cantidadUsada(cantidadUsada)
                    .build();

            detalle = detalleProduccionRepository.save(detalle);
            detallesGuardados.add(detalle);

            MovimientoInventario movimiento = MovimientoInventario.builder()
                    .materiaPrima(detalleReceta.getMateriaPrima())
                    .tipoMovimiento("salida")
                    .cantidad(cantidadUsada)
                    .motivo("Consumo en producción")
                    .referenciaId(produccion.getId())
                    .observaciones("Salida automática por producción #" + produccion.getId())
                    .build();

            movimientoInventarioRepository.save(movimiento);
        }

        produccion.setDetalles(detallesGuardados);
        produccion = produccionRepository.save(produccion);

        return mapToResponse(produccion);
    }

    public ProduccionResponse deleteProduccion(Long id, DeleteProduccionRequest request) {
        Produccion produccion = produccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producción no encontrada"));

        if (!Boolean.TRUE.equals(produccion.getActivo())) {
            throw new RuntimeException("La producción ya se encuentra dada de baja");
        }

        produccion.setActivo(false);
        produccion.setDeletedAt(LocalDateTime.now());
        produccion.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(produccionRepository.save(produccion));
    }

    public ProduccionResponse restoreProduccion(Long id) {
        Produccion produccion = produccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producción no encontrada"));

        produccion.setActivo(true);
        produccion.setDeletedAt(null);
        produccion.setMotivoBaja(null);

        return mapToResponse(produccionRepository.save(produccion));
    }

    private void validateCreate(CreateProduccionRequest request) {
        if (request.getProductoId() == null) {
            throw new RuntimeException("El producto es obligatorio");
        }

        if (request.getRecetaId() == null) {
            throw new RuntimeException("La receta es obligatoria");
        }

        if (request.getCantidadProducida() == null || request.getCantidadProducida().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("La cantidad producida debe ser mayor a 0");
        }
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private ProduccionResponse mapToResponse(Produccion produccion) {
        List<DetalleProduccionResponse> detalles = produccion.getDetalles() == null
                ? List.of()
                : produccion.getDetalles().stream()
                    .map(d -> DetalleProduccionResponse.builder()
                            .id(d.getId())
                            .materiaPrimaId(d.getMateriaPrima().getId())
                            .codigoMateriaPrima(d.getMateriaPrima().getCodigo())
                            .nombreMateriaPrima(d.getMateriaPrima().getNombre())
                            .unidadMedida(d.getMateriaPrima().getUnidadMedida())
                            .cantidadUsada(d.getCantidadUsada())
                            .build())
                    .toList();

        return ProduccionResponse.builder()
                .id(produccion.getId())
                .productoId(produccion.getProducto().getId())
                .nombreProducto(produccion.getProducto().getNombre())
                .recetaId(produccion.getReceta().getId())
                .nombreReceta(produccion.getReceta().getNombre())
                .fechaProduccion(produccion.getFechaProduccion())
                .cantidadProducida(produccion.getCantidadProducida())
                .estado(produccion.getEstado())
                .observaciones(produccion.getObservaciones())
                .activo(produccion.getActivo())
                .deletedAt(produccion.getDeletedAt())
                .motivoBaja(produccion.getMotivoBaja())
                .creadoEn(produccion.getCreadoEn())
                .actualizadoEn(produccion.getActualizadoEn())
                .detalles(detalles)
                .build();
    }
}