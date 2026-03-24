package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.InventarioMateriaPrimaResponse;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.MateriaPrima;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.MateriaPrimaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventarioMateriaPrimaService {

    private final InventarioMateriaPrimaRepository inventarioRepository;
    private final MateriaPrimaRepository materiaPrimaRepository;

    // LISTARTODOINVENTARIO
    public List<InventarioMateriaPrimaResponse> getAll() {
        return inventarioRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // OBTENER POR MATERIA PRIMA
    public InventarioMateriaPrimaResponse getByMateriaPrima(Long materiaPrimaId) {

        MateriaPrima materiaPrima = materiaPrimaRepository.findById(materiaPrimaId)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(materiaPrima)
                .orElseThrow(() -> new RuntimeException("No existe inventario para esta materia prima"));

        return mapToResponse(inventario);
    }

    // CREAR INVENTARIO (SE USA SOLO UNA VEZ)
    public InventarioMateriaPrimaResponse create(Long materiaPrimaId) {

        MateriaPrima materiaPrima = materiaPrimaRepository.findById(materiaPrimaId)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        if (inventarioRepository.existsByMateriaPrima(materiaPrima)) {
            throw new RuntimeException("Ya existe inventario para esta materia prima");
        }

        InventarioMateriaPrima inventario = InventarioMateriaPrima.builder()
                .materiaPrima(materiaPrima)
                .cantidadDisponible(BigDecimal.ZERO)
                .build();

        return mapToResponse(inventarioRepository.save(inventario));
    }

    // AJUSTE MANUAL DE STOCK
    public InventarioMateriaPrimaResponse updateStock(Long materiaPrimaId, BigDecimal nuevaCantidad) {

        MateriaPrima materiaPrima = materiaPrimaRepository.findById(materiaPrimaId)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        InventarioMateriaPrima inventario = inventarioRepository.findByMateriaPrima(materiaPrima)
                .orElseThrow(() -> new RuntimeException("Inventario no encontrado"));

        if (nuevaCantidad.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("El stock no puede ser negativo");
        }

        inventario.setCantidadDisponible(nuevaCantidad);

        return mapToResponse(inventarioRepository.save(inventario));
    }

    private InventarioMateriaPrimaResponse mapToResponse(InventarioMateriaPrima inv) {
        return InventarioMateriaPrimaResponse.builder()
                .id(inv.getId())
                .materiaPrimaId(inv.getMateriaPrima().getId())
                .codigo(inv.getMateriaPrima().getCodigo())
                .nombre(inv.getMateriaPrima().getNombre())
                .unidadMedida(inv.getMateriaPrima().getUnidadMedida())
                .cantidadDisponible(inv.getCantidadDisponible())
                .ultimaActualizacion(inv.getUltimaActualizacion())
                .build();
    }
}