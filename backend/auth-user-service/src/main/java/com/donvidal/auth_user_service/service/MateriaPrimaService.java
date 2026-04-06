package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateMateriaPrimaRequest;
import com.donvidal.auth_user_service.dto.DeleteMateriaPrimaRequest;
import com.donvidal.auth_user_service.dto.MateriaPrimaResponse;
import com.donvidal.auth_user_service.dto.UpdateMateriaPrimaRequest;
import com.donvidal.auth_user_service.entity.InventarioMateriaPrima;
import com.donvidal.auth_user_service.entity.MateriaPrima;
import com.donvidal.auth_user_service.entity.Proveedor;
import com.donvidal.auth_user_service.repository.InventarioMateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.MateriaPrimaRepository;
import com.donvidal.auth_user_service.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MateriaPrimaService {

    private final MateriaPrimaRepository materiaPrimaRepository;
    private final ProveedorRepository proveedorRepository;
    private final InventarioMateriaPrimaRepository inventarioMateriaPrimaRepository;

    public List<MateriaPrimaResponse> getActiveMateriasPrimas() {
        return materiaPrimaRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<MateriaPrimaResponse> getInactiveMateriasPrimas() {
        return materiaPrimaRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<MateriaPrimaResponse> getAllMateriasPrimas() {
        return materiaPrimaRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public MateriaPrimaResponse getMateriaPrimaById(Long id) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));
        return mapToResponse(materiaPrima);
    }

    public MateriaPrimaResponse createMateriaPrima(CreateMateriaPrimaRequest request) {
        validateCreate(request);

        String codigo = request.getCodigo().trim();
        String nombre = request.getNombre().trim();

        if (materiaPrimaRepository.existsByCodigo(codigo)) {
            throw new RuntimeException("El código ya existe");
        }

        if (materiaPrimaRepository.existsByNombre(nombre)) {
            throw new RuntimeException("El nombre ya existe");
        }

        Proveedor proveedor = proveedorRepository.findById(request.getProveedorId())
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        MateriaPrima materiaPrima = MateriaPrima.builder()
                .codigo(codigo)
                .nombre(nombre)
                .descripcion(normalizeNullable(request.getDescripcion()))
                .unidadMedida(request.getUnidadMedida().trim())
                .precioUnitario(request.getPrecioUnitario())
                .stockMinimo(request.getStockMinimo())
                .proveedor(proveedor)
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        MateriaPrima saved = materiaPrimaRepository.save(materiaPrima);

        InventarioMateriaPrima inventario = InventarioMateriaPrima.builder()
                .materiaPrima(saved)
                .cantidadDisponible(BigDecimal.ZERO)
                .build();
        inventarioMateriaPrimaRepository.save(inventario);

        return mapToResponse(saved);
    }

    public MateriaPrimaResponse updateMateriaPrima(Long id, UpdateMateriaPrimaRequest request) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        validateUpdate(request);

        String codigo = request.getCodigo().trim();
        String nombre = request.getNombre().trim();

        if (materiaPrimaRepository.existsByCodigoAndIdNot(codigo, id)) {
            throw new RuntimeException("El código ya existe");
        }

        if (materiaPrimaRepository.existsByNombreAndIdNot(nombre, id)) {
            throw new RuntimeException("El nombre ya existe");
        }

        materiaPrima.setCodigo(codigo);
        materiaPrima.setNombre(nombre);
        materiaPrima.setDescripcion(normalizeNullable(request.getDescripcion()));
        materiaPrima.setUnidadMedida(request.getUnidadMedida().trim());
        materiaPrima.setPrecioUnitario(request.getPrecioUnitario());
        materiaPrima.setStockMinimo(request.getStockMinimo());

        if (request.getProveedorId() != null) {
            Proveedor proveedor = proveedorRepository.findById(request.getProveedorId())
                    .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));
            materiaPrima.setProveedor(proveedor);
        }

        if (request.getActivo() != null) {
            materiaPrima.setActivo(request.getActivo());

            if (Boolean.TRUE.equals(request.getActivo())) {
                materiaPrima.setDeletedAt(null);
                materiaPrima.setMotivoBaja(null);
            } else {
                if (materiaPrima.getDeletedAt() == null) {
                    materiaPrima.setDeletedAt(LocalDateTime.now());
                }
                if (materiaPrima.getMotivoBaja() == null || materiaPrima.getMotivoBaja().trim().isEmpty()) {
                    materiaPrima.setMotivoBaja("Cambio de estado manual");
                }
            }
        }

        return mapToResponse(materiaPrimaRepository.save(materiaPrima));
    }

    public MateriaPrimaResponse deleteMateriaPrima(Long id, DeleteMateriaPrimaRequest request) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        if (!Boolean.TRUE.equals(materiaPrima.getActivo())) {
            throw new RuntimeException("La materia prima ya se encuentra dada de baja");
        }

        materiaPrima.setActivo(false);
        materiaPrima.setDeletedAt(LocalDateTime.now());
        materiaPrima.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual");

        return mapToResponse(materiaPrimaRepository.save(materiaPrima));
    }

    public MateriaPrimaResponse restoreMateriaPrima(Long id) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        materiaPrima.setActivo(true);
        materiaPrima.setDeletedAt(null);
        materiaPrima.setMotivoBaja(null);

        return mapToResponse(materiaPrimaRepository.save(materiaPrima));
    }

    public MateriaPrimaResponse changeStatus(Long id, Boolean activo) {
        MateriaPrima materiaPrima = materiaPrimaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Materia prima no encontrada"));

        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }

        materiaPrima.setActivo(activo);

        if (activo) {
            materiaPrima.setDeletedAt(null);
            materiaPrima.setMotivoBaja(null);
        } else {
            if (materiaPrima.getDeletedAt() == null) {
                materiaPrima.setDeletedAt(LocalDateTime.now());
            }
            if (materiaPrima.getMotivoBaja() == null || materiaPrima.getMotivoBaja().trim().isEmpty()) {
                materiaPrima.setMotivoBaja("Cambio de estado manual");
            }
        }

        return mapToResponse(materiaPrimaRepository.save(materiaPrima));
    }

    private void validateCreate(CreateMateriaPrimaRequest request) {
        validateCommon(
                request.getCodigo(),
                request.getNombre(),
                request.getUnidadMedida(),
                request.getPrecioUnitario(),
                request.getStockMinimo(),
                request.getProveedorId());
    }

    private void validateUpdate(UpdateMateriaPrimaRequest request) {
        validateCommon(
                request.getCodigo(),
                request.getNombre(),
                request.getUnidadMedida(),
                request.getPrecioUnitario(),
                request.getStockMinimo(),
                request.getProveedorId());
    }

    private void validateCommon(
            String codigo,
            String nombre,
            String unidadMedida,
            BigDecimal precioUnitario,
            BigDecimal stockMinimo,
            Long proveedorId) {
        if (codigo == null || codigo.trim().isEmpty()) {
            throw new RuntimeException("El código es obligatorio");
        }

        if (nombre == null || nombre.trim().isEmpty()) {
            throw new RuntimeException("El nombre es obligatorio");
        }

        if (unidadMedida == null || unidadMedida.trim().isEmpty()) {
            throw new RuntimeException("La unidad de medida es obligatoria");
        }

        if (precioUnitario == null || precioUnitario.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("El precio unitario no puede ser negativo");
        }

        if (stockMinimo == null || stockMinimo.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("El stock mínimo no puede ser negativo");
        }

        if (proveedorId == null) {
            throw new RuntimeException("El proveedor es obligatorio");
        }
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private MateriaPrimaResponse mapToResponse(MateriaPrima materiaPrima) {
        return MateriaPrimaResponse.builder()
                .id(materiaPrima.getId())
                .codigo(materiaPrima.getCodigo())
                .nombre(materiaPrima.getNombre())
                .descripcion(materiaPrima.getDescripcion())
                .unidadMedida(materiaPrima.getUnidadMedida())
                .precioUnitario(materiaPrima.getPrecioUnitario())
                .stockMinimo(materiaPrima.getStockMinimo())
                .proveedorId(
                        materiaPrima.getProveedor() != null
                                ? materiaPrima.getProveedor().getId()
                                : null)
                .proveedorNombre(
                        materiaPrima.getProveedor() != null
                                ? materiaPrima.getProveedor().getNombre()
                                : null)
                .activo(materiaPrima.getActivo())
                .deletedAt(materiaPrima.getDeletedAt())
                .motivoBaja(materiaPrima.getMotivoBaja())
                .creadoEn(materiaPrima.getCreadoEn())
                .actualizadoEn(materiaPrima.getActualizadoEn())
                .build();
    }
}
