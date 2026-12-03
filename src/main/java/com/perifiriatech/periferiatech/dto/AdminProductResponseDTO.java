package com.perifiriatech.periferiatech.dto;

import com.perifiriatech.periferiatech.models.ProductCategory;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AdminProductResponseDTO {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private List<ImageUploadResponseDTO> images;
    private int quantity;
    private boolean active;
    private ProductCategory productCategory;
    private Instant  createdAt;
    private Instant updatedAt;

}
