package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActivoTrue();

    List<Product> findByActivoFalse();

    List<Product> findAllByOrderByIdDesc();
}