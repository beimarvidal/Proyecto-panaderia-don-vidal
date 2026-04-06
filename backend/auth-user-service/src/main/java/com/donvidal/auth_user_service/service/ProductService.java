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

    public List<ProductResponse> getActiveProducts() {
        return productRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<ProductResponse> getInactiveProducts() {
        return productRepository.findByActivoFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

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
        validateCodigoUnico(request.getCodigo(), null);

        Product product = Product.builder()
                .nombre(request.getNombre().trim())
                .descripcion(normalize(request.getDescripcion()))
                .precio(request.getPrecio())
                .stock(request.getStock())
                .categoria(normalize(request.getCategoria()))
                .subcategoria(normalize(request.getSubcategoria()))
                .activo(request.getActivo() != null ? request.getActivo() : true)
                .codigo(normalize(request.getCodigo()))
                .unidadMedida(normalize(request.getUnidadMedida()))
                .costoEstimado(request.getCostoEstimado())
                .stockMinimo(request.getStockMinimo())
                .observaciones(normalize(request.getObservaciones()))
                .deletedAt(null)
                .motivoBaja(null)
                .build();

        return mapToResponse(productRepository.save(product));
    }

    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        validateUpdate(request);

        if (request.getCodigo() != null) {
            validateCodigoUnico(request.getCodigo(), id);
            product.setCodigo(normalize(request.getCodigo()));
        }

        product.setNombre(request.getNombre().trim());
        product.setDescripcion(normalize(request.getDescripcion()));
        product.setPrecio(request.getPrecio());
        product.setStock(request.getStock());
        product.setCategoria(normalize(request.getCategoria()));
        product.setSubcategoria(normalize(request.getSubcategoria()));

        if (request.getUnidadMedida() != null) {
            product.setUnidadMedida(normalize(request.getUnidadMedida()));
        }

        if (request.getCostoEstimado() != null) {
            product.setCostoEstimado(request.getCostoEstimado());
        }

        if (request.getStockMinimo() != null) {
            product.setStockMinimo(request.getStockMinimo());
        }

        if (request.getObservaciones() != null) {
            product.setObservaciones(normalize(request.getObservaciones()));
        }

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

    public ProductResponse restoreProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        product.setActivo(true);
        product.setDeletedAt(null);
        product.setMotivoBaja(null);

        return mapToResponse(productRepository.save(product));
    }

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

        if (request.getCostoEstimado() != null && request.getCostoEstimado().doubleValue() < 0) {
            throw new RuntimeException("El costo estimado no puede ser negativo");
        }

        if (request.getStockMinimo() != null && request.getStockMinimo() < 0) {
            throw new RuntimeException("El stock mínimo no puede ser negativo");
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

        if (request.getCostoEstimado() != null && request.getCostoEstimado().doubleValue() < 0) {
            throw new RuntimeException("El costo estimado no puede ser negativo");
        }

        if (request.getStockMinimo() != null && request.getStockMinimo() < 0) {
            throw new RuntimeException("El stock mínimo no puede ser negativo");
        }
    }

    private void validateCodigoUnico(String codigo, Long currentId) {
        String codigoNormalizado = normalize(codigo);

        if (codigoNormalizado == null) {
            return;
        }

        Product existing = productRepository.findByCodigo(codigoNormalizado).orElse(null);

        if (existing != null && (currentId == null || !existing.getId().equals(currentId))) {
            throw new RuntimeException("Ya existe un producto con el código: " + codigoNormalizado);
        }
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .nombre(product.getNombre())
                .descripcion(product.getDescripcion())
                .precio(product.getPrecio())
                .stock(product.getStock())
                .categoria(product.getCategoria())
                .subcategoria(product.getSubcategoria())
                .activo(product.getActivo())
                .codigo(product.getCodigo())
                .unidadMedida(product.getUnidadMedida())
                .costoEstimado(product.getCostoEstimado())
                .stockMinimo(product.getStockMinimo())
                .observaciones(product.getObservaciones())
                .deletedAt(product.getDeletedAt())
                .motivoBaja(product.getMotivoBaja())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}