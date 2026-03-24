package com.donvidal.auth_user_service.repository;

import com.donvidal.auth_user_service.entity.PrediccionDemanda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PrediccionDemandaRepository extends JpaRepository<PrediccionDemanda, Long> {

    List<PrediccionDemanda> findByActivoTrue();

    List<PrediccionDemanda> findByActivoFalse();

    List<PrediccionDemanda> findAllByOrderByIdDesc();
}