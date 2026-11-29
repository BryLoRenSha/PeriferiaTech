package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.Product;
import com.perifiriatech.periferiatech.services.ProductServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    @Autowired
    ProductServiceImpl productService;

    @PostMapping()
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(@RequestBody Product product) {
        return productService.createProduct(product);
    }

    @GetMapping()
    @ResponseStatus(HttpStatus.OK)
    public List<Product> findAllProducts( @RequestParam(required = false) String name) {
        return productService.findAllProducts(name);
    }

    @GetMapping("/user")
    @ResponseStatus(HttpStatus.OK)
    public List<ProductResponseDTO> findAllProductsUser(@RequestParam(required = false) String name) {
        return productService.findAllProductsUser(name);
    }


    @PutMapping("/{productId}")
    @ResponseStatus(HttpStatus.OK)
    public Product updateProduct(@PathVariable Long productId, @RequestBody Product product) {
        return productService.updateProduct(product, productId);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteProduct(@PathVariable Long productId) {
        productService.deleteProduct(productId);
    }

}
