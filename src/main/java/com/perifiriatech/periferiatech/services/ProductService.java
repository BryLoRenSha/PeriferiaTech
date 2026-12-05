package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.AdminProductResponseDTO;
import com.perifiriatech.periferiatech.dto.AdminRequestDTO;
import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.Product;

import java.util.List;
import java.util.Optional;

public interface ProductService {
    List<AdminProductResponseDTO> findAllProducts(String name);

    List <ProductResponseDTO> findAllProductsUser(String name);

    AdminProductResponseDTO createProduct(AdminRequestDTO adminRequestDTO);

    AdminProductResponseDTO updateProduct(AdminRequestDTO adminRequestDTO, Long id);

    ProductResponseDTO findProductByIdUser(Long id);
    void deleteProduct(Long id);

}
