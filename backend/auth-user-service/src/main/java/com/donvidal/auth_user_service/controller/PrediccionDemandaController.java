package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreatePrediccionDemandaRequest;
import com.donvidal.auth_user_service.dto.DeletePrediccionDemandaRequest;
import com.donvidal.auth_user_service.dto.PrediccionDemandaResponse;
import com.donvidal.auth_user_service.service.PrediccionDemandaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/predicciones-demanda")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PrediccionDemandaController {

    private final PrediccionDemandaService prediccionDemandaService;

    @GetMapping
    public ApiResponse<List<PrediccionDemandaResponse>> getActivePredicciones() {
        return ApiResponse.<List<PrediccionDemandaResponse>>builder()
                .success(true)
                .message("Predicciones activas obtenidas correctamente")
                .data(prediccionDemandaService.getActivePredicciones())
                .build();
    }

    @GetMapping("/all")
    public ApiResponse<List<PrediccionDemandaResponse>> getAllPredicciones() {
        return ApiResponse.<List<PrediccionDemandaResponse>>builder()
                .success(true)
                .message("Todas las predicciones obtenidas correctamente")
                .data(prediccionDemandaService.getAllPredicciones())
                .build();
    }

    @GetMapping("/inactive")
    public ApiResponse<List<PrediccionDemandaResponse>> getInactivePredicciones() {
        return ApiResponse.<List<PrediccionDemandaResponse>>builder()
                .success(true)
                .message("Predicciones inactivas obtenidas correctamente")
                .data(prediccionDemandaService.getInactivePredicciones())
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<PrediccionDemandaResponse> getPrediccionById(@PathVariable Long id) {
        return ApiResponse.<PrediccionDemandaResponse>builder()
                .success(true)
                .message("Predicción obtenida correctamente")
                .data(prediccionDemandaService.getPrediccionById(id))
                .build();
    }

    @PostMapping
    public ApiResponse<PrediccionDemandaResponse> createPrediccion(
            @Valid @RequestBody CreatePrediccionDemandaRequest request) {
        return ApiResponse.<PrediccionDemandaResponse>builder()
                .success(true)
                .message("Predicción creada correctamente")
                .data(prediccionDemandaService.createPrediccion(request))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<PrediccionDemandaResponse> deletePrediccion(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DeletePrediccionDemandaRequest request) {
        return ApiResponse.<PrediccionDemandaResponse>builder()
                .success(true)
                .message("Predicción dada de baja correctamente")
                .data(prediccionDemandaService.deletePrediccion(id, request))
                .build();
    }

    @PatchMapping("/{id}/restore")
    public ApiResponse<PrediccionDemandaResponse> restorePrediccion(@PathVariable Long id) {
        return ApiResponse.<PrediccionDemandaResponse>builder()
                .success(true)
                .message("Predicción reactivada correctamente")
                .data(prediccionDemandaService.restorePrediccion(id))
                .build();
    }
}