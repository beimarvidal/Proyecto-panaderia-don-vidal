package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.CreateProductRequest;
import com.donvidal.auth_user_service.dto.DeleteProductRequest;
import com.donvidal.auth_user_service.dto.ProductResponse;
import com.donvidal.auth_user_service.dto.UpdateProductRequest;
import com.donvidal.auth_user_service.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // para desarrollo (frontend React)
public class ProductController {

    private final ProductService productService;

    // 🔹 SOLO ACTIVOS
    @GetMapping
    public List<ProductResponse> getActiveProducts() {
        return productService.getActiveProducts();
    }

    // 🔹 TODOS (activos + inactivos)
    @GetMapping("/all")
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    // 🔹 SOLO INACTIVOS
    @GetMapping("/inactive")
    public List<ProductResponse> getInactiveProducts() {
        return productService.getInactiveProducts();
    }

    // 🔹 BUSCAR POR ID
    @GetMapping("/{id}")
    public ProductResponse getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    // 🔹 CREAR PRODUCTO
    @PostMapping
    public ProductResponse createProduct(
            @Valid @RequestBody CreateProductRequest request
    ) {
        return productService.createProduct(request);
    }

    // 🔹 ACTUALIZAR PRODUCTO
    @PutMapping("/{id}")
    public ProductResponse updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductRequest request
    ) {
        return productService.updateProduct(id, request);
    }

    // 🔹 BAJA LÓGICA
    @DeleteMapping("/{id}")
    public ProductResponse deleteProduct(
            @PathVariable Long id,
            @RequestBody(required = false) DeleteProductRequest request
    ) {
        return productService.deleteProduct(id, request);
    }

    // 🔹 RESTAURAR
    @PatchMapping("/{id}/restore")
    public ProductResponse restoreProduct(@PathVariable Long id) {
        return productService.restoreProduct(id);
    }

    // 🔹 CAMBIAR ESTADO
    @PatchMapping("/{id}/status")
    public ProductResponse changeStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request
    ) {
        return productService.changeStatus(id, request.getActivo());
    }

    // 🔸 DTO interno para cambio de estado
    public static class StatusRequest {
        private Boolean activo;

        public Boolean getActivo() {
            return activo;
        }

        public void setActivo(Boolean activo) {
            this.activo = activo;
        }
    }
}