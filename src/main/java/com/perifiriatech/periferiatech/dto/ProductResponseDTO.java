package com.perifiriatech.periferiatech.dto;

import com.perifiriatech.periferiatech.models.ProductCategory;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProductResponseDTO {
    private Long id;
    private String name;
    private String description;
    private ProductCategory category;
    private BigDecimal price;
    private Integer quantity;
    private List<String> images;
}
