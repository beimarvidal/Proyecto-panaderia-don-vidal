package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateMovimientoInventarioRequest;
import com.donvidal.auth_user_service.dto.MovimientoInventarioResponse;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.MateriaPrima;
import com.donvidal.auth_user_service.entity.MovimientoInventario;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.MateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.MovimientoInventarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class MovimientoInventarioService {

    private final MovimientoInventarioRepository movimientoRepository;
    private final MateriaPrimaRepository materiaPrimaRepository;
    private final InventarioMateriaPrimaRepository inventarioRepository;

    private static final Set<String> TIPOS_VALIDOS = Set.of("entrada", "salida", "ajuste");

    public List<MovimientoInventarioResponse> getAllMovimientos() {
        return movimientoRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<MovimientoInventarioResponse> getMovimientosByMateriaPrima(Long materiaPrimaId) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(materiaPrimaId)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        return movimientoRepository.findByMateriaPrimaOrderByIdDesc(materiaPrima)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<MovimientoInventarioResponse> getMovimientosByTipo(String tipoMovimiento) {
        String tipo = normalizeTipo(tipoMovimiento);

        if (!TIPOS_VALIDOS.contains(tipo)) {
            throw new RuntimeException("Tipo inválido. Use: entrada, salida o ajuste");
        }

        return movimientoRepository.findByTipoMovimientoOrderByIdDesc(tipo)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public MovimientoInventarioResponse createMovimiento(CreateMovimientoInventarioRequest request) {
        validateRequest(request);

        MateriaPrima materiaPrima = materiaPrimaRepository.findById(request.getMateriaPrimaId())
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        if (!Boolean.TRUE.equals(materiaPrima.getActivo())) {
            throw new RuntimeException("No se pueden registrar movimientos para una materia prima inactiva");
        }

        InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(materiaPrima)
                .orElseThrow(() -> new RuntimeException("No existe inventario para esta materia prima"));

        BigDecimal stockAnterior = inventario.getCantidadDisponible();
        BigDecimal stockNuevo;

        String tipo = normalizeTipo(request.getTipoMovimiento());

        if ("entrada".equals(tipo)) {
            stockNuevo = stockAnterior.add(request.getCantidad());
        } else if ("salida".equals(tipo)) {
            stockNuevo = stockAnterior.subtract(request.getCantidad());

            if (stockNuevo.compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Stock insuficiente para realizar la salida");
            }
        } else {
            if (request.getNuevoStock() == null) {
                throw new RuntimeException("Para un ajuste debe enviar nuevoStock");
            }

            if (request.getNuevoStock().compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("El nuevo stock no puede ser negativo");
            }

            stockNuevo = request.getNuevoStock();
        }

        BigDecimal cantidadMovimiento = "ajuste".equals(tipo)
                ? stockNuevo.subtract(stockAnterior).abs()
                : request.getCantidad();

        MovimientoInventario movimiento = MovimientoInventario.builder()
                .materiaPrima(materiaPrima)
                .tipoMovimiento(tipo)
                .cantidad(cantidadMovimiento)
                .motivo(normalizeNullable(request.getMotivo()))
                .referenciaId(request.getReferenciaId())
                .observaciones(normalizeNullable(request.getObservaciones()))
                .stockAnterior(stockAnterior)
                .stockNuevo(stockNuevo)
                .build();

        inventario.setCantidadDisponible(stockNuevo);

        movimiento = movimientoRepository.save(movimiento);
        inventarioRepository.save(inventario);

        return mapToResponse(movimiento);
    }

    private void validateRequest(CreateMovimientoInventarioRequest request) {
        if (request.getMateriaPrimaId() == null) {
            throw new RuntimeException("La materia prima es obligatoria");
        }

        String tipo = normalizeTipo(request.getTipoMovimiento());

        if (!TIPOS_VALIDOS.contains(tipo)) {
            throw new RuntimeException("Tipo inválido. Use: entrada, salida o ajuste");
        }

        if (!"ajuste".equals(tipo)) {
            if (request.getCantidad() == null || request.getCantidad().compareTo(BigDecimal.ZERO) <= 0) {
                throw new RuntimeException("La cantidad debe ser mayor a 0");
            }
        } else {
            if (request.getNuevoStock() == null) {
                throw new RuntimeException("Para ajuste debe enviar nuevoStock");
            }
        }
    }

    private String normalizeTipo(String tipo) {
        if (tipo == null) {
            return "";
        }
        return tipo.trim().toLowerCase();
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private MovimientoInventarioResponse mapToResponse(MovimientoInventario movimiento) {
        return MovimientoInventarioResponse.builder()
                .id(movimiento.getId())
                .materiaPrimaId(movimiento.getMateriaPrima().getId())
                .codigoMateriaPrima(movimiento.getMateriaPrima().getCodigo())
                .nombreMateriaPrima(movimiento.getMateriaPrima().getNombre())
                .unidadMedida(movimiento.getMateriaPrima().getUnidadMedida())
                .tipoMovimiento(movimiento.getTipoMovimiento())
                .cantidad(movimiento.getCantidad())
                .motivo(movimiento.getMotivo())
                .referenciaId(movimiento.getReferenciaId())
                .observaciones(movimiento.getObservaciones())
                .stockAnterior(movimiento.getStockAnterior())
                .stockNuevo(movimiento.getStockNuevo())
                .creadoEn(movimiento.getCreadoEn())
                .build();
    }
}