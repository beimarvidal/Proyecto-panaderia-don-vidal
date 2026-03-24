package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateMateriaPrimaRequest;
import com.donvidal.auth_user_service.dto.DeleteMateriaPrimaRequest;
import com.donvidal.auth_user_service.dto.MateriaPrimaResponse;
import com.donvidal.auth_user_service.dto.UpdateMateriaPrimaRequest;
import com.donvidal.auth_user_service.service.MateriaPrimaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/materias-primas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MateriaPrimaController {

    private final MateriaPrimaService materiaPrimaService;

    @GetMapping
    public List<MateriaPrimaResponse> getActiveMateriasPrimas() {
        return materiaPrimaService.getActiveMateriasPrimas();
    }

    @GetMapping("/all")
    public List<MateriaPrimaResponse> getAllMateriasPrimas() {
        return materiaPrimaService.getAllMateriasPrimas();
    }

    @GetMapping("/inactive")
    public List<MateriaPrimaResponse> getInactiveMateriasPrimas() {
        return materiaPrimaService.getInactiveMateriasPrimas();
    }

    @GetMapping("/{id}")
    public MateriaPrimaResponse getMateriaPrimaById(@PathVariable Long id) {
        return materiaPrimaService.getMateriaPrimaById(id);
    }

@PostMapping
public ApiResponse<MateriaPrimaResponse> createMateriaPrima(@Valid @RequestBody CreateMateriaPrimaRequest request) {
    return ApiResponse.<MateriaPrimaResponse>builder()
            .success(true)
            .message("Materia prima creada correctamente")
            .data(materiaPrimaService.createMateriaPrima(request))
            .build();
}

@PutMapping("/{id}")
public ApiResponse<MateriaPrimaResponse> updateMateriaPrima(@PathVariable Long id,
                                                            @Valid @RequestBody UpdateMateriaPrimaRequest request) {
    return ApiResponse.<MateriaPrimaResponse>builder()
            .success(true)
            .message("Materia prima actualizada correctamente")
            .data(materiaPrimaService.updateMateriaPrima(id, request))
            .build();
}

    @DeleteMapping("/{id}")
    public ApiResponse<MateriaPrimaResponse> deleteMateriaPrima(@PathVariable Long id,
                                                                @Valid @RequestBody(required = false) DeleteMateriaPrimaRequest request) {
        return ApiResponse.<MateriaPrimaResponse>builder()
                .success(true)
                .message("Materia prima dada de baja correctamente")
                .data(materiaPrimaService.deleteMateriaPrima(id, request))
                .build();
    }

    @PatchMapping("/{id}/restore")
    public MateriaPrimaResponse restoreMateriaPrima(@PathVariable Long id) {
        return materiaPrimaService.restoreMateriaPrima(id);
    }

    @PatchMapping("/{id}/status")
    public MateriaPrimaResponse changeStatus(@PathVariable Long id,
                                             @RequestBody Map<String, Boolean> body) {
        return materiaPrimaService.changeStatus(id, body.get("activo"));
    }
}