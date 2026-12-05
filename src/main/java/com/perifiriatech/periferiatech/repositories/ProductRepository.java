package com.perifiriatech.periferiatech.repositories;

import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByActiveTrue();

    List<Product> findByActiveTrueAndNameContainingIgnoreCase(String name);

    Optional<Product> findByIdAndActiveTrue(Long id);


}