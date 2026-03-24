package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateProduccionRequest;
import com.donvidal.auth_user_service.dto.DeleteProduccionRequest;
import com.donvidal.auth_user_service.dto.ProduccionResponse;
import com.donvidal.auth_user_service.service.ProduccionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/produccion")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProduccionController {

    private final ProduccionService produccionService;

    @GetMapping
    public List<ProduccionResponse> getActiveProducciones() {
        return produccionService.getActiveProducciones();
    }

    @GetMapping("/all")
    public List<ProduccionResponse> getAllProducciones() {
        return produccionService.getAllProducciones();
    }

    @GetMapping("/inactive")
    public List<ProduccionResponse> getInactiveProducciones() {
        return produccionService.getInactiveProducciones();
    }

    @GetMapping("/{id}")
    public ProduccionResponse getProduccionById(@PathVariable Long id) {
        return produccionService.getProduccionById(id);
    }

    @PostMapping
    public ApiResponse<ProduccionResponse> createProduccion(@Valid @RequestBody CreateProduccionRequest request) {
        return ApiResponse.<ProduccionResponse>builder()
                .success(true)
                .message("Producción registrada correctamente")
                .data(produccionService.createProduccion(request))
                .build();
    }

@DeleteMapping("/{id}")
public ApiResponse<ProduccionResponse> deleteProduccion(@PathVariable Long id,
                                                        @Valid @RequestBody(required = false) DeleteProduccionRequest request) {
    return ApiResponse.<ProduccionResponse>builder()
            .success(true)
            .message("Producción dada de baja correctamente")
            .data(produccionService.deleteProduccion(id, request))
            .build();
}

    @PatchMapping("/{id}/restore")
    public ApiResponse<ProduccionResponse> restoreProduccion(@PathVariable Long id) {
        return ApiResponse.<ProduccionResponse>builder()
                .success(true)
                .message("Producción reactivada correctamente")
                .data(produccionService.restoreProduccion(id))
                .build();
    }
}