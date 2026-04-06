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
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CompraService {

    private final CompraRepository compraRepository;
    private final DetalleCompraRepository detalleCompraRepository;
    private final ProveedorRepository proveedorRepository;
    private final MateriaPrimaRepository materiaPrimaRepository;
    private final InventarioMateriaPrimaRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoInventarioRepository;

    private static final Set<String> ESTADOS_VALIDOS = Set.of("pendiente", "recibido", "cancelado");

    public List<CompraResponse> getActiveCompras() {
        return compraRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<CompraResponse> getInactiveCompras() {
        return compraRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<CompraResponse> getAllCompras() {
        return compraRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public CompraResponse getCompraById(Long id) {
        Compra compra = compraRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra no encontrada"));
        return mapToResponse(compra);
    }

    @Transactional
    public CompraResponse createCompra(CreateCompraRequest request) {
        validateCreate(request);

        Proveedor proveedor = proveedorRepository.findById(request.getProveedorId())
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        if (!Boolean.TRUE.equals(proveedor.getActivo())) {
            throw new RuntimeException("El proveedor está inactivo");
        }

        String estado = normalizeEstado(request.getEstado());

        Compra compra = Compra.builder()
                .proveedor(proveedor)
                .fechaCompra(request.getFechaCompra())
                .estado(estado)
                .observaciones(normalizeNullable(request.getObservaciones()))
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .total(BigDecimal.ZERO)
                .detalles(new ArrayList<>())
                .build();

        compra = compraRepository.save(compra);

        BigDecimal total = BigDecimal.ZERO;
        List<DetalleCompra> detallesGuardados = new ArrayList<>();

        for (DetalleCompraRequest detalleReq : request.getDetalles()) {
            MateriaPrima materiaPrima = materiaPrimaRepository.findById(detalleReq.getMateriaPrimaId())
                    .orElseThrow(() -> new RuntimeException(
                            "Materia prima no encontrada: " + detalleReq.getMateriaPrimaId()));

            BigDecimal subtotal = detalleReq.getCantidad().multiply(detalleReq.getPrecioUnitario());

            DetalleCompra detalle = DetalleCompra.builder()
                    .compra(compra)
                    .materiaPrima(materiaPrima)
                    .cantidad(detalleReq.getCantidad())
                    .precioUnitario(detalleReq.getPrecioUnitario())
                    .subtotal(subtotal)
                    .build();

            detalle = detalleCompraRepository.save(detalle);
            detallesGuardados.add(detalle);

            total = total.add(subtotal);

            InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(materiaPrima)
                    .orElseGet(() -> inventarioRepository.save(
                            InventarioMateriaPrima.builder()
                                    .materiaPrima(materiaPrima)
                                    .cantidadDisponible(BigDecimal.ZERO)
                                    .build()));

            BigDecimal stockAnterior = inventario.getCantidadDisponible();
            BigDecimal stockNuevo = stockAnterior.add(detalleReq.getCantidad());

            inventario.setCantidadDisponible(stockNuevo);
            inventarioRepository.save(inventario);

            MovimientoInventario movimiento = MovimientoInventario.builder()
                    .materiaPrima(materiaPrima)
                    .tipoMovimiento("entrada")
                    .cantidad(detalleReq.getCantidad())
                    .stockAnterior(stockAnterior)
                    .stockNuevo(stockNuevo)
                    .motivo("Compra registrada")
                    .referenciaId(compra.getId())
                    .observaciones("Entrada automática por compra #" + compra.getId())
                    .build();

            movimientoInventarioRepository.save(movimiento);
        }

        compra.setTotal(total);
        compra.setDetalles(detallesGuardados);

        compra = compraRepository.save(compra);

        return mapToResponse(compra);
    }

    public CompraResponse deleteCompra(Long id, DeleteCompraRequest request) {
        Compra compra = compraRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra no encontrada"));

        if (!Boolean.TRUE.equals(compra.getActivo())) {
            throw new RuntimeException("La compra ya se encuentra dada de baja");
        }

        compra.setActivo(false);
        compra.setDeletedAt(LocalDateTime.now());
        compra.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual");

        return mapToResponse(compraRepository.save(compra));
    }

    public CompraResponse restoreCompra(Long id) {
        Compra compra = compraRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra no encontrada"));

        compra.setActivo(true);
        compra.setDeletedAt(null);
        compra.setMotivoBaja(null);

        return mapToResponse(compraRepository.save(compra));
    }

    public CompraResponse changeStatus(Long id, String estado) {
        Compra compra = compraRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compra no encontrada"));

        compra.setEstado(normalizeEstado(estado));

        return mapToResponse(compraRepository.save(compra));
    }

    private void validateCreate(CreateCompraRequest request) {
        if (request.getProveedorId() == null) {
            throw new RuntimeException("El proveedor es obligatorio");
        }

        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new RuntimeException("Debe enviar al menos un detalle de compra");
        }

        String estado = normalizeEstado(request.getEstado());
        if (!ESTADOS_VALIDOS.contains(estado)) {
            throw new RuntimeException("Estado inválido. Use: pendiente, recibido o cancelado");
        }

        for (DetalleCompraRequest d : request.getDetalles()) {
            if (d.getMateriaPrimaId() == null) {
                throw new RuntimeException("La materia prima es obligatoria en cada detalle");
            }
            if (d.getCantidad() == null || d.getCantidad().compareTo(BigDecimal.ZERO) <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a 0");
            }
            if (d.getPrecioUnitario() == null || d.getPrecioUnitario().compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("El precio unitario no puede ser negativo");
            }
        }
    }

    private String normalizeEstado(String estado) {
        if (estado == null || estado.trim().isEmpty()) {
            return "pendiente";
        }
        return estado.trim().toLowerCase();
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private CompraResponse mapToResponse(Compra compra) {
        List<DetalleCompraResponse> detalles = compra.getDetalles() == null
                ? List.of()
                : compra.getDetalles().stream()
                        .map(d -> DetalleCompraResponse.builder()
                                .id(d.getId())
                                .materiaPrimaId(d.getMateriaPrima().getId())
                                .codigoMateriaPrima(d.getMateriaPrima().getCodigo())
                                .nombreMateriaPrima(d.getMateriaPrima().getNombre())
                                .cantidad(d.getCantidad())
                                .precioUnitario(d.getPrecioUnitario())
                                .subtotal(d.getSubtotal())
                                .build())
                        .toList();

        return CompraResponse.builder()
                .id(compra.getId())
                .proveedorId(compra.getProveedor().getId())
                .nombreProveedor(compra.getProveedor().getNombre())
                .fechaCompra(compra.getFechaCompra())
                .total(compra.getTotal())
                .estado(compra.getEstado())
                .observaciones(compra.getObservaciones())
                .activo(compra.getActivo())
                .deletedAt(compra.getDeletedAt())
                .motivoBaja(compra.getMotivoBaja())
                .creadoEn(compra.getCreadoEn())
                .actualizadoEn(compra.getActualizadoEn())
                .detalles(detalles)
                .build();
    }
}