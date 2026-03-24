package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.ReporteComprasPorFechaResponse;
import com.donvidal.auth_user_service.dto.ReporteProductoMasVendidoResponse;
import com.donvidal.auth_user_service.dto.ReporteStockBajoResponse;
import com.donvidal.auth_user_service.dto.ReporteVentasPorFechaResponse;
import com.donvidal.auth_user_service.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping("/ventas")
    public ApiResponse<List<ReporteVentasPorFechaResponse>> getVentasPorRango(
            @RequestParam LocalDate desde,
            @RequestParam LocalDate hasta
    ) {
        return ApiResponse.<List<ReporteVentasPorFechaResponse>>builder()
                .success(true)
                .message("Reporte de ventas obtenido correctamente")
                .data(reporteService.getVentasPorRango(desde, hasta))
                .build();
    }

    @GetMapping("/productos-mas-vendidos")
    public ApiResponse<List<ReporteProductoMasVendidoResponse>> getProductosMasVendidos(
            @RequestParam LocalDate desde,
            @RequestParam LocalDate hasta
    ) {
        return ApiResponse.<List<ReporteProductoMasVendidoResponse>>builder()
                .success(true)
                .message("Reporte de productos más vendidos obtenido correctamente")
                .data(reporteService.getProductosMasVendidos(desde, hasta))
                .build();
    }

    @GetMapping("/compras")
    public ApiResponse<List<ReporteComprasPorFechaResponse>> getComprasPorRango(
            @RequestParam LocalDate desde,
            @RequestParam LocalDate hasta
    ) {
        return ApiResponse.<List<ReporteComprasPorFechaResponse>>builder()
                .success(true)
                .message("Reporte de compras obtenido correctamente")
                .data(reporteService.getComprasPorRango(desde, hasta))
                .build();
    }

    @GetMapping("/stock-bajo")
    public ApiResponse<List<ReporteStockBajoResponse>> getStockBajo() {
        return ApiResponse.<List<ReporteStockBajoResponse>>builder()
                .success(true)
                .message("Reporte de materias primas con stock bajo obtenido correctamente")
                .data(reporteService.getMateriasPrimasConStockBajo())
                .build();
    }
}