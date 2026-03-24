package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.ClienteResponse;
import com.donvidal.auth_user_service.dto.CreateClienteRequest;
import com.donvidal.auth_user_service.dto.DeleteClienteRequest;
import com.donvidal.auth_user_service.dto.UpdateClienteRequest;
import com.donvidal.auth_user_service.entity.Cliente;
import com.donvidal.auth_user_service.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepository;

    private static final Set<String> TIPOS_VALIDOS = Set.of("individual", "negocio", "mayorista");

    public List<ClienteResponse> getActiveClientes() {
        return clienteRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ClienteResponse> getInactiveClientes() {
        return clienteRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ClienteResponse> getAllClientes() {
        return clienteRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ClienteResponse getClienteById(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        return mapToResponse(cliente);
    }

    public ClienteResponse createCliente(CreateClienteRequest request) {
        validateCreate(request);

        String correoNormalizado = normalizeNullable(request.getCorreo());
        String tipoNormalizado = normalizeTipo(request.getTipo());

        if (correoNormalizado != null && clienteRepository.existsByCorreo(correoNormalizado)) {
            throw new RuntimeException("El correo ya existe");
        }

        Cliente cliente = Cliente.builder()
                .nombre(request.getNombre().trim())
                .apellido(request.getApellido().trim())
                .correo(correoNormalizado)
                .telefono(normalizeNullable(request.getTelefono()))
                .direccion(normalizeNullable(request.getDireccion()))
                .tipo(tipoNormalizado)
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(clienteRepository.save(cliente));
    }

    public ClienteResponse updateCliente(Long id, UpdateClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        validateUpdate(request);

        String correoNormalizado = normalizeNullable(request.getCorreo());
        String tipoNormalizado = normalizeTipo(request.getTipo());

        if (correoNormalizado != null && clienteRepository.existsByCorreoAndIdNot(correoNormalizado, id)) {
            throw new RuntimeException("El correo ya existe");
        }

        cliente.setNombre(request.getNombre().trim());
        cliente.setApellido(request.getApellido().trim());
        cliente.setCorreo(correoNormalizado);
        cliente.setTelefono(normalizeNullable(request.getTelefono()));
        cliente.setDireccion(normalizeNullable(request.getDireccion()));
        cliente.setTipo(tipoNormalizado);

        if (request.getActivo() != null) {
            cliente.setActivo(request.getActivo());

            if (Boolean.TRUE.equals(request.getActivo())) {
                cliente.setDeletedAt(null);
                cliente.setMotivoBaja(null);
            } else {
                if (cliente.getDeletedAt() == null) {
                    cliente.setDeletedAt(LocalDateTime.now());
                }
                if (cliente.getMotivoBaja() == null || cliente.getMotivoBaja().trim().isEmpty()) {
                    cliente.setMotivoBaja("Cambio de estado manual");
                }
            }
        }

        return mapToResponse(clienteRepository.save(cliente));
    }

    public ClienteResponse deleteCliente(Long id, DeleteClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        if (!Boolean.TRUE.equals(cliente.getActivo())) {
            throw new RuntimeException("El cliente ya se encuentra dado de baja");
        }

        cliente.setActivo(false);
        cliente.setDeletedAt(LocalDateTime.now());
        cliente.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(clienteRepository.save(cliente));
    }

    public ClienteResponse restoreCliente(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        cliente.setActivo(true);
        cliente.setDeletedAt(null);
        cliente.setMotivoBaja(null);

        return mapToResponse(clienteRepository.save(cliente));
    }

    public ClienteResponse changeStatus(Long id, Boolean activo) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }

        cliente.setActivo(activo);

        if (activo) {
            cliente.setDeletedAt(null);
            cliente.setMotivoBaja(null);
        } else {
            if (cliente.getDeletedAt() == null) {
                cliente.setDeletedAt(LocalDateTime.now());
            }
            if (cliente.getMotivoBaja() == null || cliente.getMotivoBaja().trim().isEmpty()) {
                cliente.setMotivoBaja("Cambio de estado manual");
            }
        }

        return mapToResponse(clienteRepository.save(cliente));
    }

    private void validateCreate(CreateClienteRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre es obligatorio");
        }

        if (request.getApellido() == null || request.getApellido().trim().isEmpty()) {
            throw new RuntimeException("El apellido es obligatorio");
        }

        validateTipo(request.getTipo());
    }

    private void validateUpdate(UpdateClienteRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre es obligatorio");
        }

        if (request.getApellido() == null || request.getApellido().trim().isEmpty()) {
            throw new RuntimeException("El apellido es obligatorio");
        }

        validateTipo(request.getTipo());
    }

    private void validateTipo(String tipo) {
        String valor = normalizeTipo(tipo);
        if (!TIPOS_VALIDOS.contains(valor)) {
            throw new RuntimeException("Tipo de cliente inválido. Use: individual, negocio o mayorista");
        }
    }

    private String normalizeTipo(String tipo) {
        if (tipo == null || tipo.trim().isEmpty()) {
            return "individual";
        }
        return tipo.trim().toLowerCase();
    }

    private String normalizeNullable(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    private ClienteResponse mapToResponse(Cliente cliente) {
        return ClienteResponse.builder()
                .id(cliente.getId())
                .nombre(cliente.getNombre())
                .apellido(cliente.getApellido())
                .correo(cliente.getCorreo())
                .telefono(cliente.getTelefono())
                .direccion(cliente.getDireccion())
                .tipo(cliente.getTipo())
                .activo(cliente.getActivo())
                .deletedAt(cliente.getDeletedAt())
                .motivoBaja(cliente.getMotivoBaja())
                .creadoEn(cliente.getCreadoEn())
                .actualizadoEn(cliente.getActualizadoEn())
                .build();
    }
}