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
public class VentaService {

    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final ClienteRepository clienteRepository;
    private final ProductRepository productRepository;

    private static final Set<String> ESTADOS_VALIDOS = Set.of("pendiente", "pagado", "entregado", "cancelado");

    public List<VentaResponse> getActiveVentas() {
        return ventaRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<VentaResponse> getInactiveVentas() {
        return ventaRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<VentaResponse> getAllVentas() {
        return ventaRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public VentaResponse getVentaById(Long id) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada"));
        return mapToResponse(venta);
    }

    @Transactional
    public VentaResponse createVenta(CreateVentaRequest request) {
        validateCreate(request);

        Cliente cliente = null;
        if (request.getClienteId() != null) {
            cliente = clienteRepository.findById(request.getClienteId())
                    .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

            if (!Boolean.TRUE.equals(cliente.getActivo())) {
                throw new RuntimeException("El cliente está inactivo");
            }
        }

        Venta venta = Venta.builder()
                .cliente(cliente)
                .metodoPago(normalizeNullable(request.getMetodoPago()))
                .estado(normalizeEstado(request.getEstado()))
                .observaciones(normalizeNullable(request.getObservaciones()))
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .total(BigDecimal.ZERO)
                .detalles(new ArrayList<>())
                .build();

        venta = ventaRepository.save(venta);

        BigDecimal total = BigDecimal.ZERO;
        List<DetalleVenta> detallesGuardados = new ArrayList<>();

        for (DetalleVentaRequest detalleReq : request.getDetalles()) {
            Product producto = productRepository.findById(detalleReq.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + detalleReq.getProductoId()));

            BigDecimal subtotal = detalleReq.getCantidad().multiply(detalleReq.getPrecioUnitario());

            DetalleVenta detalle = DetalleVenta.builder()
                    .venta(venta)
                    .producto(producto)
                    .cantidad(detalleReq.getCantidad())
                    .precioUnitario(detalleReq.getPrecioUnitario())
                    .subtotal(subtotal)
                    .build();

            detalle = detalleVentaRepository.save(detalle);
            detallesGuardados.add(detalle);

            total = total.add(subtotal);
        }

        venta.setTotal(total);
        venta.setDetalles(detallesGuardados);
        venta = ventaRepository.save(venta);

        return mapToResponse(venta);
    }

    public VentaResponse deleteVenta(Long id, DeleteVentaRequest request) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada"));

        if (!Boolean.TRUE.equals(venta.getActivo())) {
            throw new RuntimeException("La venta ya se encuentra dada de baja");
        }

        venta.setActivo(false);
        venta.setDeletedAt(LocalDateTime.now());
        venta.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(ventaRepository.save(venta));
    }

    public VentaResponse restoreVenta(Long id) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada"));

        venta.setActivo(true);
        venta.setDeletedAt(null);
        venta.setMotivoBaja(null);

        return mapToResponse(ventaRepository.save(venta));
    }

    public VentaResponse changeStatus(Long id, String estado) {
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada"));

        venta.setEstado(normalizeEstado(estado));

        return mapToResponse(ventaRepository.save(venta));
    }

    private void validateCreate(CreateVentaRequest request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new RuntimeException("Debe enviar al menos un detalle de venta");
        }

        String estado = normalizeEstado(request.getEstado());
        if (!ESTADOS_VALIDOS.contains(estado)) {
            throw new RuntimeException("Estado inválido. Use: pendiente, pagado, entregado o cancelado");
        }

        for (DetalleVentaRequest d : request.getDetalles()) {
            if (d.getProductoId() == null) {
                throw new RuntimeException("El producto es obligatorio en cada detalle");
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

    private VentaResponse mapToResponse(Venta venta) {
        List<DetalleVentaResponse> detalles = venta.getDetalles() == null
                ? List.of()
                : venta.getDetalles().stream()
                    .map(d -> DetalleVentaResponse.builder()
                            .id(d.getId())
                            .productoId(d.getProducto().getId())
                            .nombreProducto(d.getProducto().getNombre())
                            .cantidad(d.getCantidad())
                            .precioUnitario(d.getPrecioUnitario())
                            .subtotal(d.getSubtotal())
                            .build())
                    .toList();

        String nombreCliente = venta.getCliente() == null
                ? "Cliente ocasional"
                : venta.getCliente().getNombre() + " " + venta.getCliente().getApellido();

        Long clienteId = venta.getCliente() == null ? null : venta.getCliente().getId();

        return VentaResponse.builder()
                .id(venta.getId())
                .clienteId(clienteId)
                .nombreCliente(nombreCliente)
                .fechaVenta(venta.getFechaVenta())
                .total(venta.getTotal())
                .metodoPago(venta.getMetodoPago())
                .estado(venta.getEstado())
                .observaciones(venta.getObservaciones())
                .activo(venta.getActivo())
                .deletedAt(venta.getDeletedAt())
                .motivoBaja(venta.getMotivoBaja())
                .creadoEn(venta.getCreadoEn())
                .actualizadoEn(venta.getActualizadoEn())
                .detalles(detalles)
                .build();
    }
}