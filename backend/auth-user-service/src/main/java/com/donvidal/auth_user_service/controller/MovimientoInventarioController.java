package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.CreateMovimientoInventarioRequest;
import com.donvidal.auth_user_service.dto.MovimientoInventarioResponse;
import com.donvidal.auth_user_service.service.MovimientoInventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movimientos-inventario")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MovimientoInventarioController {

    private final MovimientoInventarioService movimientoInventarioService;

    @GetMapping
    public List<MovimientoInventarioResponse> getAllMovimientos() {
        return movimientoInventarioService.getAllMovimientos();
    }

    @GetMapping("/materia-prima/{materiaPrimaId}")
    public List<MovimientoInventarioResponse> getMovimientosByMateriaPrima(@PathVariable Long materiaPrimaId) {
        return movimientoInventarioService.getMovimientosByMateriaPrima(materiaPrimaId);
    }

    @GetMapping("/tipo/{tipoMovimiento}")
    public List<MovimientoInventarioResponse> getMovimientosByTipo(@PathVariable String tipoMovimiento) {
        return movimientoInventarioService.getMovimientosByTipo(tipoMovimiento);
    }

    @PostMapping
    public MovimientoInventarioResponse createMovimiento(@RequestBody CreateMovimientoInventarioRequest request) {
        return movimientoInventarioService.createMovimiento(request);
    }
}