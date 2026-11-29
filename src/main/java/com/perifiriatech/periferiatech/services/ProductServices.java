package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.Product;

import java.util.List;

public interface ProductServices {
    List<Product> findAllProducts(String name);

    List <ProductResponseDTO> findAllProductsUser(String name);

    Product createProduct(Product product);

    Product updateProduct(Product product, Long id);

    void deleteProduct(Long id);

}
