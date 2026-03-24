package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreatePrediccionDemandaRequest;
import com.donvidal.auth_user_service.dto.DeletePrediccionDemandaRequest;
import com.donvidal.auth_user_service.dto.PrediccionDemandaResponse;
import com.donvidal.auth_user_service.entity.PrediccionDemanda;
import com.donvidal.auth_user_service.entity.Product;
import com.donvidal.auth_user_service.repository.PrediccionDemandaRepository;
import com.donvidal.auth_user_service.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PrediccionDemandaService {

    private final PrediccionDemandaRepository prediccionRepository;
    private final ProductRepository productRepository;

    public List<PrediccionDemandaResponse> getActivePredicciones() {
        return prediccionRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<PrediccionDemandaResponse> getInactivePredicciones() {
        return prediccionRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<PrediccionDemandaResponse> getAllPredicciones() {
        return prediccionRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public PrediccionDemandaResponse getPrediccionById(Long id) {
        PrediccionDemanda prediccion = prediccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Predicción no encontrada"));
        return mapToResponse(prediccion);
    }

    public PrediccionDemandaResponse createPrediccion(CreatePrediccionDemandaRequest request) {
        validateCreate(request);

        Product producto = productRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        PrediccionDemanda prediccion = PrediccionDemanda.builder()
                .producto(producto)
                .fechaPrediccion(request.getFechaPrediccion())
                .fechaObjetivo(request.getFechaObjetivo())
                .demandaEstimada(request.getDemandaEstimada())
                .modeloUsado(request.getModeloUsado().trim())
                .margenError(request.getMargenError())
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(prediccionRepository.save(prediccion));
    }

    public PrediccionDemandaResponse deletePrediccion(Long id, DeletePrediccionDemandaRequest request) {
        PrediccionDemanda prediccion = prediccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Predicción no encontrada"));

        if (!Boolean.TRUE.equals(prediccion.getActivo())) {
            throw new RuntimeException("La predicción ya se encuentra dada de baja");
        }

        prediccion.setActivo(false);
        prediccion.setDeletedAt(LocalDateTime.now());
        prediccion.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(prediccionRepository.save(prediccion));
    }

    public PrediccionDemandaResponse restorePrediccion(Long id) {
        PrediccionDemanda prediccion = prediccionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Predicción no encontrada"));

        prediccion.setActivo(true);
        prediccion.setDeletedAt(null);
        prediccion.setMotivoBaja(null);

        return mapToResponse(prediccionRepository.save(prediccion));
    }

    private void validateCreate(CreatePrediccionDemandaRequest request) {
        if (request.getProductoId() == null) {
            throw new RuntimeException("El producto es obligatorio");
        }

        if (request.getFechaObjetivo() == null) {
            throw new RuntimeException("La fecha objetivo es obligatoria");
        }

        if (request.getDemandaEstimada() == null || request.getDemandaEstimada().compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("La demanda estimada no puede ser negativa");
        }

        if (request.getModeloUsado() == null || request.getModeloUsado().trim().isEmpty()) {
            throw new RuntimeException("El modelo usado es obligatorio");
        }

        if (request.getMargenError() != null && request.getMargenError().compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("El margen de error no puede ser negativo");
        }
    }

    private PrediccionDemandaResponse mapToResponse(PrediccionDemanda prediccion) {
        return PrediccionDemandaResponse.builder()
                .id(prediccion.getId())
                .productoId(prediccion.getProducto().getId())
                .nombreProducto(prediccion.getProducto().getNombre())
                .fechaPrediccion(prediccion.getFechaPrediccion())
                .fechaObjetivo(prediccion.getFechaObjetivo())
                .demandaEstimada(prediccion.getDemandaEstimada())
                .modeloUsado(prediccion.getModeloUsado())
                .margenError(prediccion.getMargenError())
                .activo(prediccion.getActivo())
                .deletedAt(prediccion.getDeletedAt())
                .motivoBaja(prediccion.getMotivoBaja())
                .creadoEn(prediccion.getCreadoEn())
                .actualizadoEn(prediccion.getActualizadoEn())
                .build();
    }
}