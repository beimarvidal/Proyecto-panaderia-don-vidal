package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.service.RecetaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/recetas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RecetaController {

    private final RecetaService recetaService;

    @GetMapping
    public List<RecetaResponse> getActiveRecetas() {
        return recetaService.getActiveRecetas();
    }

    @GetMapping("/all")
    public List<RecetaResponse> getAllRecetas() {
        return recetaService.getAllRecetas();
    }

    @GetMapping("/inactive")
    public List<RecetaResponse> getInactiveRecetas() {
        return recetaService.getInactiveRecetas();
    }

    @GetMapping("/{id}")
    public RecetaResponse getRecetaById(@PathVariable Long id) {
        return recetaService.getRecetaById(id);
    }

@PostMapping
public ApiResponse<RecetaResponse> createReceta(@Valid @RequestBody CreateRecetaRequest request) {
    return ApiResponse.<RecetaResponse>builder()
            .success(true)
            .message("Receta creada correctamente")
            .data(recetaService.createReceta(request))
            .build();
}

@PutMapping("/{id}")
public ApiResponse<RecetaResponse> updateReceta(@PathVariable Long id,
                                                @Valid @RequestBody UpdateRecetaRequest request) {
    return ApiResponse.<RecetaResponse>builder()
            .success(true)
            .message("Receta actualizada correctamente")
            .data(recetaService.updateReceta(id, request))
            .build();
}

@DeleteMapping("/{id}")
public ApiResponse<RecetaResponse> deleteReceta(@PathVariable Long id,
                                                @Valid @RequestBody(required = false) DeleteRecetaRequest request) {
    return ApiResponse.<RecetaResponse>builder()
            .success(true)
            .message("Receta dada de baja correctamente")
            .data(recetaService.deleteReceta(id, request))
            .build();
}
    @PatchMapping("/{id}/restore")
    public ApiResponse<RecetaResponse> restoreReceta(@PathVariable Long id) {
        return ApiResponse.<RecetaResponse>builder()
            .success(true)
            .message("Receta restaurada correctamente")
            .data(recetaService.restoreReceta(id))
            .build();
    }
}