package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.AdminProductResponseDTO;
import com.perifiriatech.periferiatech.dto.AdminRequestDTO;
import com.perifiriatech.periferiatech.models.Product;
import com.perifiriatech.periferiatech.services.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {
    @Autowired
    ProductService productService;

    @PostMapping()
    @ResponseStatus(HttpStatus.CREATED)
    public AdminProductResponseDTO createProduct(@Valid @RequestBody AdminRequestDTO adminRequestDTO) {
        return productService.createProduct(adminRequestDTO);
    }

    @GetMapping()
    @ResponseStatus(HttpStatus.OK)
    public List<AdminProductResponseDTO> findAllProducts( @RequestParam(required = false) String name) {
        return productService.findAllProducts(name);
    }


    @PutMapping("/{productId}")
    @ResponseStatus(HttpStatus.OK)
    public AdminProductResponseDTO updateProduct( @PathVariable Long productId, @Valid @RequestBody AdminRequestDTO adminRequestDTO) {
        return productService.updateProduct(adminRequestDTO, productId);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteProduct(@PathVariable Long productId) {
        productService.deleteProduct(productId);
    }

}
