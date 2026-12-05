package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.services.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user/products")
public class UserProductController {

    @Autowired
    private ProductService productService;

    @GetMapping()
    @ResponseStatus(HttpStatus.OK)
    public List<ProductResponseDTO> findAllProductsUser(@RequestParam(required = false) String name) {
        return productService.findAllProductsUser(name);
    }

    @GetMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public ProductResponseDTO findProductsUser(@PathVariable Long id) {
        return productService.findProductByIdUser(id);
    }
}
