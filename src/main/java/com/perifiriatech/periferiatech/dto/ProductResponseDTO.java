package com.perifiriatech.periferiatech.dto;

import com.perifiriatech.periferiatech.models.ProductCategory;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProductResponseDTO {
    private String name;
    private String description;
    private ProductCategory category;
    private BigDecimal price;
    private Integer quantity;
    private String image;
    private boolean active;
}
