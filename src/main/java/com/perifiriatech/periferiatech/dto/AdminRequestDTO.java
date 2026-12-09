package com.perifiriatech.periferiatech.dto;

import com.perifiriatech.periferiatech.models.ProductCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminRequestDTO {
    @NotBlank(message = "El nombre de producto es obligatorio")
    private String name;
    @NotBlank(message = "la descripcion del producto es obligatorio")
    private String description;
    @NotNull
    private ProductCategory category;
    @Positive
    @NotNull
    private BigDecimal price;
    @Positive
    @NotNull
    private Integer quantity;
    @NotNull
    @Size(min = 4, max = 6, message = "Cada producto debe tener minimo 4 fotos")
    private List<ImageUploadResponseDTO> images;
    private boolean active;
}
