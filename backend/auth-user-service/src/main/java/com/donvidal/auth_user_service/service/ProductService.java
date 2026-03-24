package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.CreateProductRequest;
import com.donvidal.auth_user_service.dto.DeleteProductRequest;
import com.donvidal.auth_user_service.dto.ProductResponse;
import com.donvidal.auth_user_service.dto.UpdateProductRequest;
import com.donvidal.auth_user_service.entity.Product;
import com.donvidal.auth_user_service.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    // SOLO ACTIVOS
    public List<ProductResponse> getActiveProducts() {
        return productRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // SOLO INACTIVOS
    public List<ProductResponse> getInactiveProducts() {
        return productRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // TODOS
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        return mapToResponse(product);
    }

    public ProductResponse createProduct(CreateProductRequest request) {
        validateCreate(request);

        Product product = Product.builder()
                .nombre(request.getNombre().trim())
                .descripcion(request.getDescripcion() != null ? request.getDescripcion().trim() : null)
                .precio(request.getPrecio())
                .stock(request.getStock())
                .categoria(request.getCategoria() != null ? request.getCategoria().trim() : null)
                .activo(true)
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(productRepository.save(product));
    }

    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        validateUpdate(request);

        product.setNombre(request.getNombre().trim());
        product.setDescripcion(request.getDescripcion() != null ? request.getDescripcion().trim() : null);
        product.setPrecio(request.getPrecio());
        product.setStock(request.getStock());
        product.setCategoria(request.getCategoria() != null ? request.getCategoria().trim() : null);

        if (request.getActivo() != null) {
            product.setActivo(request.getActivo());

            if (Boolean.TRUE.equals(request.getActivo())) {
                product.setDeletedAt(null);
                product.setMotivoBaja(null);
            } else {
                if (product.getDeletedAt() == null) {
                    product.setDeletedAt(LocalDateTime.now());
                }
                if (product.getMotivoBaja() == null || product.getMotivoBaja().trim().isEmpty()) {
                    product.setMotivoBaja("Cambio de estado manual");
                }
            }
        }

        return mapToResponse(productRepository.save(product));
    }

    // BAJA LOGICA
    public ProductResponse deleteProduct(Long id, DeleteProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (!Boolean.TRUE.equals(product.getActivo())) {
            throw new RuntimeException("El producto ya se encuentra dado de baja");
        }

        product.setActivo(false);
        product.setDeletedAt(LocalDateTime.now());
        product.setMotivoBaja(
                request != null && request.getMotivoBaja() != null && !request.getMotivoBaja().trim().isEmpty()
                        ? request.getMotivoBaja().trim()
                        : "Baja lógica manual"
        );

        return mapToResponse(productRepository.save(product));
    }

    // REACTIVAR
    public ProductResponse restoreProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        product.setActivo(true);
        product.setDeletedAt(null);
        product.setMotivoBaja(null);

        return mapToResponse(productRepository.save(product));
    }

    // CAMBIO DE ESTADO
    public ProductResponse changeStatus(Long id, Boolean activo) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (activo == null) {
            throw new RuntimeException("El estado activo es obligatorio");
        }

        product.setActivo(activo);

        if (activo) {
            product.setDeletedAt(null);
            product.setMotivoBaja(null);
        } else {
            if (product.getDeletedAt() == null) {
                product.setDeletedAt(LocalDateTime.now());
            }
            if (product.getMotivoBaja() == null || product.getMotivoBaja().trim().isEmpty()) {
                product.setMotivoBaja("Cambio de estado manual");
            }
        }

        return mapToResponse(productRepository.save(product));
    }

    private void validateCreate(CreateProductRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre del producto es obligatorio");
        }

        if (request.getPrecio() == null || request.getPrecio().doubleValue() <= 0) {
            throw new RuntimeException("El precio debe ser mayor a 0");
        }

        if (request.getStock() == null || request.getStock() < 0) {
            throw new RuntimeException("El stock no puede ser negativo");
        }
    }

    private void validateUpdate(UpdateProductRequest request) {
        if (request.getNombre() == null || request.getNombre().trim().isEmpty()) {
            throw new RuntimeException("El nombre del producto es obligatorio");
        }

        if (request.getPrecio() == null || request.getPrecio().doubleValue() <= 0) {
            throw new RuntimeException("El precio debe ser mayor a 0");
        }

        if (request.getStock() == null || request.getStock() < 0) {
            throw new RuntimeException("El stock no puede ser negativo");
        }
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .nombre(product.getNombre())
                .descripcion(product.getDescripcion())
                .precio(product.getPrecio())
                .stock(product.getStock())
                .categoria(product.getCategoria())
                .activo(product.getActivo())
                .deletedAt(product.getDeletedAt())
                .motivoBaja(product.getMotivoBaja())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}