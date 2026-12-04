package com.perifiriatech.periferiatech.repositories;

import com.perifiriatech.periferiatech.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByName(String name);

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByActiveTrue();

    List<Product> findByActiveTrueAndNameContainingIgnoreCase(String name);
}