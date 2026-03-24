package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateUserRequest;
import com.donvidal.auth_user_service.dto.DeleteUserRequest;
import com.donvidal.auth_user_service.dto.UpdateUserRequest;
import com.donvidal.auth_user_service.dto.UserResponse;
import com.donvidal.auth_user_service.entity.Role;
import com.donvidal.auth_user_service.entity.User;
import com.donvidal.auth_user_service.repository.RoleRepository;
import com.donvidal.auth_user_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    // SOLO ACTIVOS
    public List<UserResponse> getActiveUsers() {
        return userRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // SOLO INACTIVOS / BAJA
    public List<UserResponse> getInactiveUsers() {
        return userRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // TODOS
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return mapToResponse(user);
    }

    public UserResponse createUser(CreateUserRequest request) {
        validateCreate(request);

        Set<Role> roles = buildRolesForCreate(request.getRoles());

        User user = User.builder()
                .nombre(request.getNombre())
                .apellido(request.getApellido())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .telefono(request.getTelefono())
                .direccion(request.getDireccion())
                .fechaNacimiento(request.getFechaNacimiento())
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .roles(roles)
                .build();

        return mapToResponse(userRepository.save(user));
    }

    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        validateUpdate(id, request);

        user.setNombre(request.getNombre());
        user.setApellido(request.getApellido());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setTelefono(request.getTelefono());
        user.setDireccion(request.getDireccion());
        user.setFechaNacimiento(request.getFechaNacimiento());

        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        if (request.getActivo() != null) {
            user.setActivo(request.getActivo());

            if (request.getActivo()) {
                user.setDeletedAt(null);
                user.setMotivoBaja(null);
            }
        }

        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            Set<Role> roles = request.getRoles().stream()
                    .map(roleName -> roleRepository.findByNombre(roleName)
                            .orElseThrow(() -> new RuntimeException("Rol no encontrado: " + roleName)))
                    .collect(Collectors.toSet());
            user.setRoles(roles);
        }

        return mapToResponse(userRepository.save(user));
    }

    // BAJA LOGICA
    public UserResponse deleteUser(Long id, DeleteUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!Boolean.TRUE.equals(user.getActivo())) {
            throw new RuntimeException("El usuario ya se encuentra dado de baja");
        }

        user.setActivo(false);
        user.setDeletedAt(LocalDateTime.now());
        user.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(userRepository.save(user));
    }

    // REACTIVAR
    public UserResponse restoreUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        user.setActivo(true);
        user.setDeletedAt(null);
        user.setMotivoBaja(null);

        return mapToResponse(userRepository.save(user));
    }

    // CAMBIO DE ESTADO MANUAL
    public UserResponse changeStatus(Long id, Boolean activo) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }

        user.setActivo(activo);

        if (activo) {
            user.setDeletedAt(null);
            user.setMotivoBaja(null);
        } else {
            if (user.getDeletedAt() == null) {
                user.setDeletedAt(LocalDateTime.now());
            }
            if (user.getMotivoBaja() == null || user.getMotivoBaja().trim().isEmpty()) {
                user.setMotivoBaja("Cambio de estado manual");
            }
        }

        return mapToResponse(userRepository.save(user));
    }

    public List<String> getAllRoles() {
        return roleRepository.findAll()
                .stream()
                .map(Role::getNombre)
                .toList();
    }

    private void validateCreate(CreateUserRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("Nombre obligatorio");
        }

        if (request.getApellido() == null || request.getApellido().trim().isEmpty()) {
            throw new RuntimeException("Apellido obligatorio");
        }

        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username obligatorio");
        }

        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email obligatorio");
        }

        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password obligatorio");
        }

        if (userRepository.existsByUsername(request.getUsername().trim())) {
            throw new RuntimeException("El username ya existe");
        }

        if (userRepository.existsByEmail(request.getEmail().trim())) {
            throw new RuntimeException("El email ya existe");
        }
    }

    private void validateUpdate(Long id, UpdateUserRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("Nombre obligatorio");
        }

        if (request.getApellido() == null || request.getApellido().trim().isEmpty()) {
            throw new RuntimeException("Apellido obligatorio");
        }

        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username obligatorio");
        }

        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email obligatorio");
        }

        if (userRepository.existsByUsernameAndIdNot(request.getUsername().trim(), id)) {
            throw new RuntimeException("El username ya existe");
        }

        if (userRepository.existsByEmailAndIdNot(request.getEmail().trim(), id)) {
            throw new RuntimeException("El email ya existe");
        }
    }

    private Set<Role> buildRolesForCreate(Set<String> roleNames) {
        if (roleNames == null || roleNames.isEmpty()) {
            return Set.of(
                    roleRepository.findByNombre("USER")
                            .orElseThrow(() -> new RuntimeException("Rol USER no existe"))
            );
        }

        return roleNames.stream()
                .map(roleName -> roleRepository.findByNombre(roleName)
                        .orElseThrow(() -> new RuntimeException("Rol no encontrado: " + roleName)))
                .collect(Collectors.toSet());
    }

    private UserResponse mapToResponse(User user) {
        Set<String> roles = user.getRoles() == null
                ? Set.of()
                : user.getRoles().stream()
                    .map(Role::getNombre)
                    .collect(Collectors.toSet());

        return UserResponse.builder()
                .id(user.getId())
                .nombre(user.getNombre())
                .apellido(user.getApellido())
                .username(user.getUsername())
                .email(user.getEmail())
                .telefono(user.getTelefono())
                .direccion(user.getDireccion())
                .fechaNacimiento(user.getFechaNacimiento())
                .activo(user.getActivo())
                .deletedAt(user.getDeletedAt())
                .motivoBaja(user.getMotivoBaja())
                .roles(roles)
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}