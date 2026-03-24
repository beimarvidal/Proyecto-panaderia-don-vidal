package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.service.CompraService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/compras")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CompraController {

    private final CompraService compraService;

    @GetMapping
    public List<CompraResponse> getActiveCompras() {
        return compraService.getActiveCompras();
    }

    @GetMapping("/all")
    public List<CompraResponse> getAllCompras() {
        return compraService.getAllCompras();
    }

    @GetMapping("/inactive")
    public List<CompraResponse> getInactiveCompras() {
        return compraService.getInactiveCompras();
    }

    @GetMapping("/{id}")
    public CompraResponse getCompraById(@PathVariable Long id) {
        return compraService.getCompraById(id);
    }

    @PostMapping
    public ApiResponse<CompraResponse> createCompra(@Valid @RequestBody CreateCompraRequest request) {
        return ApiResponse.<CompraResponse>builder()
                .success(true)
                .message("Compra creada correctamente")
                .data(compraService.createCompra(request))
                .build();
    }

    @DeleteMapping("/{id}")
    public CompraResponse deleteCompra(@PathVariable Long id,
            @RequestBody(required = false) DeleteCompraRequest request) {
        return compraService.deleteCompra(id, request);
    }

    @PatchMapping("/{id}/restore")
    public CompraResponse restoreCompra(@PathVariable Long id) {
        return compraService.restoreCompra(id);
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<CompraResponse> changeStatus(@PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ApiResponse.<CompraResponse>builder()
                .success(true)
                .message("Estado de la compra actualizado correctamente")
                .data(compraService.changeStatus(id, body.get("estado")))
                .build();

    }
}