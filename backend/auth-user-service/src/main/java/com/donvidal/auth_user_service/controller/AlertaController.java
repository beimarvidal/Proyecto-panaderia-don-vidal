package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.AlertaResponse;
import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateAlertaRequest;
import com.donvidal.auth_user_service.dto.DeleteAlertaRequest;
import com.donvidal.auth_user_service.service.AlertaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/alertas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AlertaController {

    private final AlertaService alertaService;

    @GetMapping
    public List<AlertaResponse> getActiveAlertas() {
        return alertaService.getActiveAlertas();
    }

    @GetMapping("/all")
    public List<AlertaResponse> getAllAlertas() {
        return alertaService.getAllAlertas();
    }

    @GetMapping("/inactive")
    public List<AlertaResponse> getInactiveAlertas() {
        return alertaService.getInactiveAlertas();
    }

    @GetMapping("/pending")
    public List<AlertaResponse> getPendingAlertas() {
        return alertaService.getPendingAlertas();
    }

    @GetMapping("/{id}")
    public AlertaResponse getAlertaById(@PathVariable Long id) {
        return alertaService.getAlertaById(id);
    }

    @PostMapping
    public ApiResponse<AlertaResponse> createAlerta(@Valid @RequestBody CreateAlertaRequest request) {
        return ApiResponse.<AlertaResponse>builder()
                .success(true)
                .message("Alerta creada correctamente")
                .data(alertaService.createAlerta(request))
                .build();
    }

@PostMapping("/generate/stock-minimo")
public ApiResponse<Integer> generateStockMinimoAlerts() {
    return ApiResponse.<Integer>builder()
            .success(true)
            .message("Alertas de stock mínimo generadas correctamente")
            .data(alertaService.generarAlertasStockMinimo())
            .build();
}
    @PatchMapping("/{id}/attend")
    public ApiResponse<AlertaResponse> markAsAttended(@PathVariable Long id) {
        return ApiResponse.<AlertaResponse>builder()
                .success(true)
                .message("Alerta marcada como atendida")
                .data(alertaService.markAsAttended(id))
                .build();
    }

    @PatchMapping("/{id}/reopen")
    public ApiResponse<AlertaResponse> restoreAttended(@PathVariable Long id) {
        return ApiResponse.<AlertaResponse>builder()
                .success(true)
                .message("Alerta reabierta correctamente")
                .data(alertaService.restoreAttended(id))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<AlertaResponse> deleteAlerta(@PathVariable Long id,
            @Valid @RequestBody(required = false) DeleteAlertaRequest request) {
        return ApiResponse.<AlertaResponse>builder()
                .success(true)
                .message("Alerta dada de baja correctamente")
                .data(alertaService.deleteAlerta(id, request))
                .build();
    }

    @PatchMapping("/{id}/restore")
    public ApiResponse<AlertaResponse> restoreAlerta(@PathVariable Long id) {
        return ApiResponse.<AlertaResponse>builder()
                .success(true)
                .message("Alerta reactivada correctamente")
                .data(alertaService.restoreAlerta(id))
                .build();
    }
}