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
public class RecetaService {

    private final RecetaRepository recetaRepository;
    private final DetalleRecetaRepository detalleRecetaRepository;
    private final ProductRepository productRepository;
    private final MateriaPrimaRepository materiaPrimaRepository;

    public List<RecetaResponse> getActiveRecetas() {
        return recetaRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<RecetaResponse> getInactiveRecetas() {
        return recetaRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<RecetaResponse> getAllRecetas() {
        return recetaRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public RecetaResponse getRecetaById(Long id) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));
        return mapToResponse(receta);
    }

    @Transactional
    public RecetaResponse createReceta(CreateRecetaRequest request) {
        validateCreate(request);

        Product producto = productRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (!Boolean.TRUE.equals(producto.getActivo())) {
            throw new RuntimeException("El producto está inactivo");
        }

        Receta receta = Receta.builder()
                .producto(producto)
                .nombre(request.getNombre().trim())
                .descripcion(normalizeNullable(request.getDescripcion()))
                .rendimientoEstimado(request.getRendimientoEstimado())
                .tiempoPreparacionMin(request.getTiempoPreparacionMin())
                .tiempoHorneadoMin(request.getTiempoHorneadoMin())
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .detalles(new ArrayList<>())
                .build();

        receta = recetaRepository.save(receta);

        List<DetalleReceta> detallesGuardados = new ArrayList<>();

        for (DetalleRecetaRequest detalleReq : request.getDetalles()) {
            MateriaPrima materiaPrima = materiaPrimaRepository.findById(detalleReq.getMateriaPrimaId())
                    .orElseThrow(() -> new RuntimeException(
                            "Materia prima no encontrada: " + detalleReq.getMateriaPrimaId()
                    ));

            if (!Boolean.TRUE.equals(materiaPrima.getActivo())) {
                throw new RuntimeException("La materia prima está inactiva: " + materiaPrima.getNombre());
            }

            DetalleReceta detalle = DetalleReceta.builder()
                    .receta(receta)
                    .materiaPrima(materiaPrima)
                    .cantidadRequerida(detalleReq.getCantidadRequerida())
                    .unidadMedida(normalizeNullable(detalleReq.getUnidadMedida()))
                    .build();

            detalle = detalleRecetaRepository.save(detalle);
            detallesGuardados.add(detalle);
        }

        receta.setDetalles(detallesGuardados);
        receta = recetaRepository.save(receta);

        return mapToResponse(receta);
    }

    @Transactional
    public RecetaResponse updateReceta(Long id, UpdateRecetaRequest request) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        validateUpdate(request);

        Product producto = productRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (!Boolean.TRUE.equals(producto.getActivo())) {
            throw new RuntimeException("El producto está inactivo");
        }

        receta.setProducto(producto);
        receta.setNombre(request.getNombre().trim());
        receta.setDescripcion(normalizeNullable(request.getDescripcion()));
        receta.setRendimientoEstimado(request.getRendimientoEstimado());
        receta.setTiempoPreparacionMin(request.getTiempoPreparacionMin());
        receta.setTiempoHorneadoMin(request.getTiempoHorneadoMin());

        if (request.getActivo() != null) {
            receta.setActivo(request.getActivo());

            if (Boolean.TRUE.equals(request.getActivo())) {
                receta.setDeletedAt(null);
                receta.setMotivoBaja(null);
            } else {
                if (receta.getDeletedAt() == null) {
                    receta.setDeletedAt(LocalDateTime.now());
                }
                if (receta.getMotivoBaja() == null || receta.getMotivoBaja().trim().isEmpty()) {
                    receta.setMotivoBaja("Cambio de estado manual");
                }
            }
        }

        detalleRecetaRepository.deleteAll(receta.getDetalles());
        receta.getDetalles().clear();

        List<DetalleReceta> nuevosDetalles = new ArrayList<>();

        for (DetalleRecetaRequest detalleReq : request.getDetalles()) {
            MateriaPrima materiaPrima = materiaPrimaRepository.findById(detalleReq.getMateriaPrimaId())
                    .orElseThrow(() -> new RuntimeException(
                            "Materia prima no encontrada: " + detalleReq.getMateriaPrimaId()
                    ));

            if (!Boolean.TRUE.equals(materiaPrima.getActivo())) {
                throw new RuntimeException("La materia prima está inactiva: " + materiaPrima.getNombre());
            }

            DetalleReceta detalle = DetalleReceta.builder()
                    .receta(receta)
                    .materiaPrima(materiaPrima)
                    .cantidadRequerida(detalleReq.getCantidadRequerida())
                    .unidadMedida(normalizeNullable(detalleReq.getUnidadMedida()))
                    .build();

            detalle = detalleRecetaRepository.save(detalle);
            nuevosDetalles.add(detalle);
        }

        receta.setDetalles(nuevosDetalles);
        receta = recetaRepository.save(receta);

        return mapToResponse(receta);
    }

    public RecetaResponse deleteReceta(Long id, DeleteRecetaRequest request) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        if (!Boolean.TRUE.equals(receta.getActivo())) {
            throw new RuntimeException("La receta ya se encuentra dada de baja");
        }

        receta.setActivo(false);
        receta.setDeletedAt(LocalDateTime.now());
        receta.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(recetaRepository.save(receta));
    }

    public RecetaResponse restoreReceta(Long id) {
        Receta receta = recetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        receta.setActivo(true);
        receta.setDeletedAt(null);
        receta.setMotivoBaja(null);

        return mapToResponse(recetaRepository.save(receta));
    }

    private void validateCreate(CreateRecetaRequest request) {
        validateCommon(
                request.getProductoId(),
                request.getNombre(),
                request.getRendimientoEstimado(),
                request.getDetalles()
        );
    }

    private void validateUpdate(UpdateRecetaRequest request) {
        validateCommon(
                request.getProductoId(),
                request.getNombre(),
                request.getRendimientoEstimado(),
                request.getDetalles()
        );
    }

    private void validateCommon(
            Long productoId,
            String nombre,
            BigDecimal rendimientoEstimado,
            List<DetalleRecetaRequest> detalles
    ) {
        if (productoId == null) {
            throw new RuntimeException("El producto es obligatorio");
        }

        if (nombre == null || nombre.trim().isEmpty()) {
            throw new RuntimeException("El nombre de la receta es obligatorio");
        }

        if (rendimientoEstimado == null || rendimientoEstimado.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("El rendimiento estimado debe ser mayor a 0");
        }

        if (detalles == null || detalles.isEmpty()) {
            throw new RuntimeException("Debe enviar al menos un detalle para la receta");
        }

        for (DetalleRecetaRequest detalle : detalles) {
            if (detalle.getMateriaPrimaId() == null) {
                throw new RuntimeException("La materia prima es obligatoria en cada detalle");
            }
            if (detalle.getCantidadRequerida() == null
                    || detalle.getCantidadRequerida().compareTo(BigDecimal.ZERO) <= 0) {
                throw new RuntimeException("La cantidad requerida debe ser mayor a 0");
            }
        }
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private RecetaResponse mapToResponse(Receta receta) {
        List<DetalleRecetaResponse> detalles = receta.getDetalles() == null
                ? List.of()
                : receta.getDetalles().stream()
                .map(d -> DetalleRecetaResponse.builder()
                        .id(d.getId())
                        .materiaPrimaId(d.getMateriaPrima().getId())
                        .codigoMateriaPrima(d.getMateriaPrima().getCodigo())
                        .nombreMateriaPrima(d.getMateriaPrima().getNombre())
                        .unidadMedida(d.getUnidadMedida() != null
                                ? d.getUnidadMedida()
                                : d.getMateriaPrima().getUnidadMedida())
                        .cantidadRequerida(d.getCantidadRequerida())
                        .build())
                .toList();

        return RecetaResponse.builder()
                .id(receta.getId())
                .productoId(receta.getProducto().getId())
                .nombreProducto(receta.getProducto().getNombre())
                .nombre(receta.getNombre())
                .descripcion(receta.getDescripcion())
                .rendimientoEstimado(receta.getRendimientoEstimado())
                .tiempoPreparacionMin(receta.getTiempoPreparacionMin())
                .tiempoHorneadoMin(receta.getTiempoHorneadoMin())
                .activo(receta.getActivo())
                .deletedAt(receta.getDeletedAt())
                .motivoBaja(receta.getMotivoBaja())
                .creadoEn(receta.getCreadoEn())
                .actualizadoEn(receta.getActualizadoEn())
                .detalles(detalles)
                .build();
    }
}