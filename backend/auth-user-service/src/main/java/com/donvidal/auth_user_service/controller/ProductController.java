package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.ApiResponse;
import com.donvidal.auth_user_service.dto.CreateProductRequest;
import com.donvidal.auth_user_service.dto.DeleteProductRequest;
import com.donvidal.auth_user_service.dto.ProductResponse;
import com.donvidal.auth_user_service.dto.UpdateProductRequest;
import com.donvidal.auth_user_service.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;

    // SOLO ACTIVOS
    @GetMapping
    public List<ProductResponse> getActiveProducts() {
        return productService.getActiveProducts();
    }

    // TODOS
    @GetMapping("/all")
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    // SOLO INACTIVOS
    @GetMapping("/inactive")
    public List<ProductResponse> getInactiveProducts() {
        return productService.getInactiveProducts();
    }

    @GetMapping("/{id}")
    public ProductResponse getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

@PostMapping
public ApiResponse<ProductResponse> createProduct(@Valid @RequestBody CreateProductRequest request) {
    return ApiResponse.<ProductResponse>builder()
            .success(true)
            .message("Producto creado correctamente")
            .data(productService.createProduct(request))
            .build();
}

@PutMapping("/{id}")
public ApiResponse<ProductResponse> updateProduct(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateProductRequest request) {
    return ApiResponse.<ProductResponse>builder()
            .success(true)
            .message("Producto actualizado correctamente")
            .data(productService.updateProduct(id, request))
            .build();
}

    // BAJA LOGICA
    @DeleteMapping("/{id}")
    public ApiResponse<ProductResponse> deleteProduct(@PathVariable Long id,
                                                     @Valid @RequestBody(required = false) DeleteProductRequest request) {
        return ApiResponse.<ProductResponse>builder()
                .success(true)
                .message("Producto dado de baja correctamente")
                .data(productService.deleteProduct(id, request))
                .build();
    }

    // REACTIVAR
    @PatchMapping("/{id}/restore")
    public ProductResponse restoreProduct(@PathVariable Long id) {
        return productService.restoreProduct(id);
    }

    // CAMBIO DE ESTADO
    @PatchMapping("/{id}/status")
    public ProductResponse changeStatus(@PathVariable Long id,
                                        @RequestBody Map<String, Boolean> body) {
        return productService.changeStatus(id, body.get("activo"));
    }
}