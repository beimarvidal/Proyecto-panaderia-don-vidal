package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.service.VentaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class VentaController {

    private final VentaService ventaService;

    @GetMapping
    public List<VentaResponse> getActiveVentas() {
        return ventaService.getActiveVentas();
    }

    @GetMapping("/all")
    public List<VentaResponse> getAllVentas() {
        return ventaService.getAllVentas();
    }

    @GetMapping("/inactive")
    public List<VentaResponse> getInactiveVentas() {
        return ventaService.getInactiveVentas();
    }

    @GetMapping("/{id}")
    public VentaResponse getVentaById(@PathVariable Long id) {
        return ventaService.getVentaById(id);
    }

@PostMapping
public ApiResponse<VentaResponse> createVenta(@Valid @RequestBody CreateVentaRequest request) {
    return ApiResponse.<VentaResponse>builder()
            .success(true)
            .message("Venta creada correctamente")
            .data(ventaService.createVenta(request))
            .build();
}
@DeleteMapping("/{id}")
public ApiResponse<VentaResponse> deleteVenta(@PathVariable Long id,
                                              @Valid @RequestBody(required = false) DeleteVentaRequest request) {
    return ApiResponse.<VentaResponse>builder()
            .success(true)
            .message("Venta dada de baja correctamente")
            .data(ventaService.deleteVenta(id, request))
            .build();
}

    @PatchMapping("/{id}/restore")
    public VentaResponse restoreVenta(@PathVariable Long id) {
        return ventaService.restoreVenta(id);
    }

@PatchMapping("/{id}/status")
public ApiResponse<VentaResponse> changeStatus(@PathVariable Long id,
                                               @RequestBody Map<String, String> body) {
    return ApiResponse.<VentaResponse>builder()
            .success(true)
            .message("Estado de la venta actualizado correctamente")
            .data(ventaService.changeStatus(id, body.get("estado")))
            .build();
}
}