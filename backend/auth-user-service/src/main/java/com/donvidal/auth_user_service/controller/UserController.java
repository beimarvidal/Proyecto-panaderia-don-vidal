package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateUserRequest;
import com.donvidal.auth_user_service.dto.DeleteUserRequest;
import com.donvidal.auth_user_service.dto.UpdateUserRequest;
import com.donvidal.auth_user_service.dto.UserResponse;
import com.donvidal.auth_user_service.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    // SOLO ACTIVOS
    @GetMapping("/users")
    public List<UserResponse> getActiveUsers() {
        return userService.getActiveUsers();
    }

    // TODOS
    @GetMapping("/users/all")
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // SOLO INACTIVOS
    @GetMapping("/users/inactive")
    public List<UserResponse> getInactiveUsers() {
        return userService.getInactiveUsers();
    }

    @GetMapping("/users/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @PostMapping("/users")
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ApiResponse.<UserResponse>builder()
                .success(true)
                .message("Usuario creado correctamente")
                .data(userService.createUser(request))
                .build();
    }

    @PutMapping("/users/{id}")
    public ApiResponse<UserResponse> updateUser(@PathVariable Long id,
            @Valid @RequestBody UpdateUserRequest request) {
        return ApiResponse.<UserResponse>builder()
                .success(true)
                .message("Usuario actualizado correctamente")
                .data(userService.updateUser(id, request))
                .build();
    }

    // BAJA LOGICA
    @DeleteMapping("/users/{id}")
    public ApiResponse<UserResponse> deleteUser(@PathVariable Long id,
            @Valid @RequestBody(required = false) DeleteUserRequest request) {
        return ApiResponse.<UserResponse>builder()
                .success(true)
                .message("Usuario dado de baja correctamente")
                .data(userService.deleteUser(id, request))
                .build();
    }

    // REACTIVAR
    @PatchMapping("/users/{id}/restore")
    public UserResponse restoreUser(@PathVariable Long id) {
        return userService.restoreUser(id);
    }

    // CAMBIO DE ESTADO
    @PatchMapping("/users/{id}/status")
    public UserResponse changeStatus(@PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        return userService.changeStatus(id, body.get("activo"));
    }

    @GetMapping("/roles")
    public List<String> getAllRoles() {
        return userService.getAllRoles();
    }
}