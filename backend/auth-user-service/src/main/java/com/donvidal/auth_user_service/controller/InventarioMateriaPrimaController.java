package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.InventarioMateriaPrimaResponse;
import com.donvidal.auth_user_service.service.InventarioMateriaPrimaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InventarioMateriaPrimaController {

    private final InventarioMateriaPrimaService inventarioService;

    @GetMapping
    public List<InventarioMateriaPrimaResponse> getAll() {
        return inventarioService.getAll();
    }

    @GetMapping("/stock-bajo")
    public List<InventarioMateriaPrimaResponse> getStockBajo() {
        return inventarioService.getStockBajo();
    }

    @GetMapping("/{materiaPrimaId}")
    public InventarioMateriaPrimaResponse getByMateriaPrima(@PathVariable Long materiaPrimaId) {
        return inventarioService.getByMateriaPrima(materiaPrimaId);
    }

    @PostMapping("/{materiaPrimaId}")
    public InventarioMateriaPrimaResponse create(@PathVariable Long materiaPrimaId) {
        return inventarioService.create(materiaPrimaId);
    }

    @PatchMapping("/{materiaPrimaId}")
    public InventarioMateriaPrimaResponse updateStock(
            @PathVariable Long materiaPrimaId,
            @RequestBody Map<String, BigDecimal> body) {

        return inventarioService.updateStock(
                materiaPrimaId,
                body.get("cantidad")
        );
    }
}