package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateProveedorRequest;
import com.donvidal.auth_user_service.dto.DeleteProveedorRequest;
import com.donvidal.auth_user_service.dto.ProveedorResponse;
import com.donvidal.auth_user_service.dto.UpdateProveedorRequest;
import com.donvidal.auth_user_service.service.ProveedorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/proveedores")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProveedorController {

    private final ProveedorService proveedorService;

    @GetMapping
    public List<ProveedorResponse> getActiveProveedores() {
        return proveedorService.getActiveProveedores();
    }

    @GetMapping("/all")
    public List<ProveedorResponse> getAllProveedores() {
        return proveedorService.getAllProveedores();
    }

    @GetMapping("/inactive")
    public List<ProveedorResponse> getInactiveProveedores() {
        return proveedorService.getInactiveProveedores();
    }

    @GetMapping("/{id}")
    public ProveedorResponse getProveedorById(@PathVariable Long id) {
        return proveedorService.getProveedorById(id);
    }

    @PostMapping
    public ApiResponse<ProveedorResponse> createProveedor(@Valid @RequestBody CreateProveedorRequest request) {
        return ApiResponse.<ProveedorResponse>builder()
                .success(true)
                .message("Proveedor creado correctamente")
                .data(proveedorService.createProveedor(request))
                .build();
    }

    @PutMapping("/{id}")
    public ApiResponse<ProveedorResponse> updateProveedor(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProveedorRequest request
    ) {
        return ApiResponse.<ProveedorResponse>builder()
                .success(true)
                .message("Proveedor actualizado correctamente")
                .data(proveedorService.updateProveedor(id, request))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<ProveedorResponse> deleteProveedor(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DeleteProveedorRequest request
    ) {
        return ApiResponse.<ProveedorResponse>builder()
                .success(true)
                .message("Proveedor dado de baja correctamente")
                .data(proveedorService.deleteProveedor(id, request))
                .build();
    }

    @PatchMapping("/{id}/restore")
    public ProveedorResponse restoreProveedor(@PathVariable Long id) {
        return proveedorService.restoreProveedor(id);
    }

    @PatchMapping("/{id}/status")
    public ProveedorResponse changeStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return proveedorService.changeStatus(id, body.get("activo"));
    }
}