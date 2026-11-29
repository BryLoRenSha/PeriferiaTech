package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.Product;
import com.perifiriatech.periferiatech.repositories.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProductServiceImpl implements  ProductServices {
    @Autowired
    ProductRepository productRepository;
    @Override
    public List<Product> findAllProducts(String name) {
        if(name != null && !name.isBlank()){
            return productRepository.findByNameContainingIgnoreCase(name);
        }else {
            return productRepository.findAll();
        }
    }

    @Override
    public List<ProductResponseDTO> findAllProductsUser(String name) {
        List<Product> products = new ArrayList<>();

        if(name != null && !name.isBlank()){
            products =  productRepository.findByNameContainingIgnoreCase(name);

        }else {
            products =  productRepository.findAll();
        }
        return products.stream()
                .map(product -> ProductResponseDTO.builder()
                        .name(product.getName())
                        .description(product.getDescription())
                        .price(product.getPrice())
                        .quantity(product.getQuantity())
                        .image(product.getImg())
                        .active(product.isActive())
                        .build())
                .toList();

    }

    @Override
    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    @Override
    public Product updateProduct(Product product,  Long id) {
        Product getProduct = productRepository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND));

        getProduct.setName(product.getName());
        getProduct.setPrice(product.getPrice());
        getProduct.setCategory(product.getCategory());
        getProduct.setDescription(product.getDescription());
        getProduct.setQuantity(product.getQuantity());
        getProduct.setImg(product.getImg());
        getProduct.setActive(product.isActive());

        return productRepository.save(getProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }


}
