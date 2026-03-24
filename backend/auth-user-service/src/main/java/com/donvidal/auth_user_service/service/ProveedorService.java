package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateProveedorRequest;
import com.donvidal.auth_user_service.dto.DeleteProveedorRequest;
import com.donvidal.auth_user_service.dto.ProveedorResponse;
import com.donvidal.auth_user_service.dto.UpdateProveedorRequest;
import com.donvidal.auth_user_service.entity.Proveedor;
import com.donvidal.auth_user_service.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProveedorService {

    private final ProveedorRepository proveedorRepository;

    public List<ProveedorResponse> getActiveProveedores() {
        return proveedorRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProveedorResponse> getInactiveProveedores() {
        return proveedorRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProveedorResponse> getAllProveedores() {
        return proveedorRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ProveedorResponse getProveedorById(Long id) {
        Proveedor proveedor = proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));
        return mapToResponse(proveedor);
    }

    public ProveedorResponse createProveedor(CreateProveedorRequest request) {
        validateCreate(request);

        String correoNormalizado = normalizeNullable(request.getCorreo());

        if (correoNormalizado != null && proveedorRepository.existsByCorreo(correoNormalizado)) {
            throw new RuntimeException("El correo ya existe");
        }

        Proveedor proveedor = Proveedor.builder()
                .nombre(request.getNombre().trim())
                .correo(correoNormalizado)
                .telefono(normalizeNullable(request.getTelefono()))
                .direccion(normalizeNullable(request.getDireccion()))
                .contacto(normalizeNullable(request.getContacto()))
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(proveedorRepository.save(proveedor));
    }

    public ProveedorResponse updateProveedor(Long id, UpdateProveedorRequest request) {
        Proveedor proveedor = proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        validateUpdate(request);

        String correoNormalizado = normalizeNullable(request.getCorreo());

        if (correoNormalizado != null && proveedorRepository.existsByCorreoAndIdNot(correoNormalizado, id)) {
            throw new RuntimeException("El correo ya existe");
        }

        proveedor.setNombre(request.getNombre().trim());
        proveedor.setCorreo(correoNormalizado);
        proveedor.setTelefono(normalizeNullable(request.getTelefono()));
        proveedor.setDireccion(normalizeNullable(request.getDireccion()));
        proveedor.setContacto(normalizeNullable(request.getContacto()));

        if (request.getActivo() != null) {
            proveedor.setActivo(request.getActivo());

            if (Boolean.TRUE.equals(request.getActivo())) {
                proveedor.setDeletedAt(null);
                proveedor.setMotivoBaja(null);
            } else {
                if (proveedor.getDeletedAt() == null) {
                    proveedor.setDeletedAt(LocalDateTime.now());
                }
                if (proveedor.getMotivoBaja() == null || proveedor.getMotivoBaja().trim().isEmpty()) {
                    proveedor.setMotivoBaja("Cambio de estado manual");
                }
            }
        }

        return mapToResponse(proveedorRepository.save(proveedor));
    }

    public ProveedorResponse deleteProveedor(Long id, DeleteProveedorRequest request) {
        Proveedor proveedor = proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        if (!Boolean.TRUE.equals(proveedor.getActivo())) {
            throw new RuntimeException("El proveedor ya se encuentra dado de baja");
        }

        proveedor.setActivo(false);
        proveedor.setDeletedAt(LocalDateTime.now());
        proveedor.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(proveedorRepository.save(proveedor));
    }

    public ProveedorResponse restoreProveedor(Long id) {
        Proveedor proveedor = proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        proveedor.setActivo(true);
        proveedor.setDeletedAt(null);
        proveedor.setMotivoBaja(null);

        return mapToResponse(proveedorRepository.save(proveedor));
    }

    public ProveedorResponse changeStatus(Long id, Boolean activo) {
        Proveedor proveedor = proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }

        proveedor.setActivo(activo);

        if (activo) {
            proveedor.setDeletedAt(null);
            proveedor.setMotivoBaja(null);
        } else {
            if (proveedor.getDeletedAt() == null) {
                proveedor.setDeletedAt(LocalDateTime.now());
            }
            if (proveedor.getMotivoBaja() == null || proveedor.getMotivoBaja().trim().isEmpty()) {
                proveedor.setMotivoBaja("Cambio de estado manual");
            }
        }

        return mapToResponse(proveedorRepository.save(proveedor));
    }

    private void validateCreate(CreateProveedorRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre del proveedor es obligatorio");
        }
    }

    private void validateUpdate(UpdateProveedorRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre del proveedor es obligatorio");
        }
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private ProveedorResponse mapToResponse(Proveedor proveedor) {
        return ProveedorResponse.builder()
                .id(proveedor.getId())
                .nombre(proveedor.getNombre())
                .correo(proveedor.getCorreo())
                .telefono(proveedor.getTelefono())
                .direccion(proveedor.getDireccion())
                .contacto(proveedor.getContacto())
                .activo(proveedor.getActivo())
                .deletedAt(proveedor.getDeletedAt())
                .motivoBaja(proveedor.getMotivoBaja())
                .creadoEn(proveedor.getCreadoEn())
                .actualizadoEn(proveedor.getActualizadoEn())
                .build();
    }
}