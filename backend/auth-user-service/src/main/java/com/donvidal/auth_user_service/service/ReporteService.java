package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.ReporteComprasPorFechaResponse;
import com.donvidal.auth_user_service.dto.ReporteProductoMasVendidoResponse;
import com.donvidal.auth_user_service.dto.ReporteStockBajoResponse;
import com.donvidal.auth_user_service.dto.ReporteVentasPorFechaResponse;
import com.donvidal.auth_user_service.entity.Compra;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.Venta;
import com.donvidal.auth_user_service.exception.BadRequestException;
import com.donvidal.auth_user_service.repository.CompraRepository;
import com.donvidal.auth_user_service.repository.DetalleVentaRepository;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReporteService {

    private final VentaRepository ventaRepository;
    private final CompraRepository compraRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final InventarioMateriaPrimaRepository inventarioRepository;

    public List<ReporteVentasPorFechaResponse> getVentasPorRango(LocalDate desde, LocalDate hasta) {
        validarRangoFechas(desde, hasta);

        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime fin = hasta.atTime(LocalTime.MAX);

        List<Venta> ventas = ventaRepository.findByFechaVentaBetweenAndActivoTrueOrderByFechaVentaDesc(inicio, fin);

        return ventas.stream()
                .map(v -> ReporteVentasPorFechaResponse.builder()
                        .ventaId(v.getId())
                        .fechaVenta(v.getFechaVenta())
                        .cliente(v.getCliente() == null
                                ? "Cliente ocasional"
                                : v.getCliente().getNombre() + " " + v.getCliente().getApellido())
                        .total(v.getTotal())
                        .metodoPago(v.getMetodoPago())
                        .estado(v.getEstado())
                        .build())
                .toList();
    }

    public List<ReporteProductoMasVendidoResponse> getProductosMasVendidos(LocalDate desde, LocalDate hasta) {
        validarRangoFechas(desde, hasta);

        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime fin = hasta.atTime(LocalTime.MAX);

        List<Object[]> rows = detalleVentaRepository.findProductosMasVendidos(inicio, fin);

        return rows.stream()
                .map(r -> ReporteProductoMasVendidoResponse.builder()
                        .productoId((Long) r[0])
                        .nombreProducto((String) r[1])
                        .totalCantidadVendida((BigDecimal) r[2])
                        .totalIngresos((BigDecimal) r[3])
                        .build())
                .toList();
    }

    public List<ReporteComprasPorFechaResponse> getComprasPorRango(LocalDate desde, LocalDate hasta) {
        validarRangoFechas(desde, hasta);

        List<Compra> compras = compraRepository.findByFechaCompraBetweenAndActivoTrueOrderByFechaCompraDesc(desde, hasta);

        return compras.stream()
                .map(c -> ReporteComprasPorFechaResponse.builder()
                        .compraId(c.getId())
                        .fechaCompra(c.getFechaCompra())
                        .proveedor(c.getProveedor().getNombre())
                        .total(c.getTotal())
                        .estado(c.getEstado())
                        .build())
                .toList();
    }

    public List<ReporteStockBajoResponse> getMateriasPrimasConStockBajo() {
        List<InventarioMateriaPrima> inventarios = inventarioRepository.findStockBajo();

        return inventarios.stream()
                .map(i -> ReporteStockBajoResponse.builder()
                        .materiaPrimaId(i.getMateriaPrima().getId())
                        .codigo(i.getMateriaPrima().getCodigo())
                        .nombre(i.getMateriaPrima().getNombre())
                        .unidadMedida(i.getMateriaPrima().getUnidadMedida())
                        .stockActual(i.getCantidadDisponible())
                        .stockMinimo(i.getMateriaPrima().getStockMinimo())
                        .build())
                .toList();
    }

    private void validarRangoFechas(LocalDate desde, LocalDate hasta) {
        if (desde == null || hasta == null) {
            throw new BadRequestException("Las fechas desde y hasta son obligatorias");
        }

        if (desde.isAfter(hasta)) {
            throw new BadRequestException("La fecha desde no puede ser mayor que la fecha hasta");
        }
    }
}