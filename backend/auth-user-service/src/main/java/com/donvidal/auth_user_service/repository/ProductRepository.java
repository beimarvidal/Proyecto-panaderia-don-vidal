package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActivoTrueOrderByIdDesc();

    List<Product> findByActivoFalseOrderByIdDesc();

    List<Product> findByActivoTrue();

    List<Product> findByActivoFalse();

    List<Product> findAllByOrderByIdDesc();

    Optional<Product> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

}