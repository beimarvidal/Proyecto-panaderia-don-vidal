package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateProduccionRequest;
import com.donvidal.auth_user_service.dto.DeleteProduccionRequest;
import com.donvidal.auth_user_service.dto.DetalleProduccionResponse;
import com.donvidal.auth_user_service.dto.ProduccionResponse;
import com.donvidal.auth_user_service.entity.DetalleProduccion;
import com.donvidal.auth_user_service.entity.DetalleReceta;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.MovimientoInventario;
import com.donvidal.auth_user_service.entity.Produccion;
import com.donvidal.auth_user_service.entity.Product;
import com.donvidal.auth_user_service.entity.Receta;
import com.donvidal.auth_user_service.repository.DetalleProduccionRepository;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.MovimientoInventarioRepository;
import com.donvidal.auth_user_service.repository.ProductRepository;
import com.donvidal.auth_user_service.repository.ProduccionRepository;
import com.donvidal.auth_user_service.repository.RecetaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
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
    private final AlertaService alertaService;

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

        if (!Boolean.TRUE.equals(producto.getActivo())) {
            throw new RuntimeException("El producto está inactivo");
        }

        Receta receta = recetaRepository.findById(request.getRecetaId())
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        if (!Boolean.TRUE.equals(receta.getActivo())) {
            throw new RuntimeException("La receta está inactiva");
        }

        if (!receta.getProducto().getId().equals(producto.getId())) {
            throw new RuntimeException("La receta no pertenece al producto seleccionado");
        }

        if (receta.getRendimientoEstimado() == null
                || receta.getRendimientoEstimado().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("La receta no tiene un rendimiento estimado válido");
        }

        BigDecimal factor = request.getCantidadProducida()
                .divide(receta.getRendimientoEstimado(), 6, RoundingMode.HALF_UP);

        Produccion produccion = Produccion.builder()
                .producto(producto)
                .receta(receta)
                .fechaProduccion(request.getFechaProduccion())
                .cantidadProducida(request.getCantidadProducida())
                .estado("completado")
                .numeroLote(normalizeNullable(request.getNumeroLote()))
                .observaciones(normalizeNullable(request.getObservaciones()))
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .detalles(new ArrayList<>())
                .build();

        produccion = produccionRepository.save(produccion);

        for (DetalleReceta detalleReceta : receta.getDetalles()) {
            InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(detalleReceta.getMateriaPrima())
                    .orElseThrow(() -> new RuntimeException(
                            "No existe inventario para la materia prima: "
                                    + detalleReceta.getMateriaPrima().getNombre()
                    ));

            BigDecimal cantidadUsada = detalleReceta.getCantidadRequerida()
                    .multiply(factor)
                    .setScale(2, RoundingMode.HALF_UP);

            BigDecimal stockAnterior = inventario.getCantidadDisponible();
            BigDecimal stockNuevo = stockAnterior.subtract(cantidadUsada);

            if (stockNuevo.compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException(
                        "Stock insuficiente para la materia prima: "
                                + detalleReceta.getMateriaPrima().getNombre()
                );
            }

            inventario.setCantidadDisponible(stockNuevo);
            inventarioRepository.save(inventario);

            DetalleProduccion detalle = DetalleProduccion.builder()
                    .produccion(produccion)
                    .materiaPrima(detalleReceta.getMateriaPrima())
                    .cantidadUsada(cantidadUsada)
                    .build();

            detalle = detalleProduccionRepository.save(detalle);
            produccion.getDetalles().add(detalle);

            MovimientoInventario movimiento = MovimientoInventario.builder()
                    .materiaPrima(detalleReceta.getMateriaPrima())
                    .tipoMovimiento("salida")
                    .cantidad(cantidadUsada)
                    .stockAnterior(stockAnterior)
                    .stockNuevo(stockNuevo)
                    .motivo("Consumo en producción")
                    .referenciaId(produccion.getId())
                    .observaciones("Salida automática por producción #" + produccion.getId())
                    .build();

            movimientoInventarioRepository.save(movimiento);
        }

        alertaService.generarAlertasStockMinimo();

        return mapToResponse(produccion);
    }

    @Transactional
    public ProduccionResponse deleteProduccion(Long id, DeleteProduccionRequest request) {
        Produccion produccion = produccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producción no encontrada"));

        if (!Boolean.TRUE.equals(produccion.getActivo())) {
            throw new RuntimeException("La producción ya se encuentra dada de baja");
        }

        if (produccion.getDetalles() != null && !produccion.getDetalles().isEmpty()) {
            for (DetalleProduccion detalle : produccion.getDetalles()) {
                InventarioMateriaPrima inventario = inventarioRepository
                        .findByMateriaPrima(detalle.getMateriaPrima())
                        .orElseThrow(() -> new RuntimeException(
                                "Inventario no encontrado para: " + detalle.getMateriaPrima().getNombre()
                        ));

                BigDecimal stockAnterior = inventario.getCantidadDisponible();
                BigDecimal stockNuevo = stockAnterior.add(detalle.getCantidadUsada());

                inventario.setCantidadDisponible(stockNuevo);
                inventarioRepository.save(inventario);

                MovimientoInventario movimiento = MovimientoInventario.builder()
                        .materiaPrima(detalle.getMateriaPrima())
                        .tipoMovimiento("entrada")
                        .cantidad(detalle.getCantidadUsada())
                        .stockAnterior(stockAnterior)
                        .stockNuevo(stockNuevo)
                        .motivo("Reversión por baja de producción")
                        .referenciaId(produccion.getId())
                        .observaciones("Entrada automática por eliminación de producción #" + produccion.getId())
                        .build();

                movimientoInventarioRepository.save(movimiento);

                alertaService.resolverAlertasStockMinimo(detalle.getMateriaPrima().getId());
            }
        }

        produccion.setActivo(false);
        produccion.setEstado("cancelado");
        produccion.setDeletedAt(LocalDateTime.now());
        produccion.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        Produccion saved = produccionRepository.save(produccion);

        alertaService.generarAlertasStockMinimo();

        return mapToResponse(saved);
    }

    @Transactional
    public ProduccionResponse restoreProduccion(Long id) {
        Produccion produccion = produccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producción no encontrada"));

        if (Boolean.TRUE.equals(produccion.getActivo())) {
            throw new RuntimeException("La producción ya se encuentra activa");
        }

        if (produccion.getDetalles() == null || produccion.getDetalles().isEmpty()) {
            throw new RuntimeException("La producción no tiene detalles para restaurar inventario");
        }

        for (DetalleProduccion detalle : produccion.getDetalles()) {
            InventarioMateriaPrima inventario = inventarioRepository
                    .findByMateriaPrima(detalle.getMateriaPrima())
                    .orElseThrow(() -> new RuntimeException(
                            "Inventario no encontrado para: " + detalle.getMateriaPrima().getNombre()
                    ));

            BigDecimal stockActual = inventario.getCantidadDisponible();
            BigDecimal stockResultante = stockActual.subtract(detalle.getCantidadUsada());

            if (stockResultante.compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException(
                        "No se puede restaurar la producción. Stock insuficiente para la materia prima: "
                                + detalle.getMateriaPrima().getNombre()
                );
            }
        }

        for (DetalleProduccion detalle : produccion.getDetalles()) {
            InventarioMateriaPrima inventario = inventarioRepository
                    .findByMateriaPrima(detalle.getMateriaPrima())
                    .orElseThrow(() -> new RuntimeException(
                            "Inventario no encontrado para: " + detalle.getMateriaPrima().getNombre()
                    ));

            BigDecimal stockAnterior = inventario.getCantidadDisponible();
            BigDecimal stockNuevo = stockAnterior.subtract(detalle.getCantidadUsada());

            inventario.setCantidadDisponible(stockNuevo);
            inventarioRepository.save(inventario);

            MovimientoInventario movimiento = MovimientoInventario.builder()
                    .materiaPrima(detalle.getMateriaPrima())
                    .tipoMovimiento("salida")
                    .cantidad(detalle.getCantidadUsada())
                    .stockAnterior(stockAnterior)
                    .stockNuevo(stockNuevo)
                    .motivo("Reaplicación por restauración de producción")
                    .referenciaId(produccion.getId())
                    .observaciones("Salida automática por restauración de producción #" + produccion.getId())
                    .build();

            movimientoInventarioRepository.save(movimiento);
        }

        produccion.setActivo(true);
        produccion.setEstado("completado");
        produccion.setDeletedAt(null);
        produccion.setMotivoBaja(null);

        Produccion saved = produccionRepository.save(produccion);

        alertaService.generarAlertasStockMinimo();

        return mapToResponse(saved);
    }

    private void validateCreate(CreateProduccionRequest request) {
        if (request.getProductoId() == null) {
            throw new RuntimeException("El producto es obligatorio");
        }

        if (request.getRecetaId() == null) {
            throw new RuntimeException("La receta es obligatoria");
        }

        if (request.getCantidadProducida() == null
                || request.getCantidadProducida().compareTo(BigDecimal.ZERO) <= 0) {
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
                .numeroLote(produccion.getNumeroLote())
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