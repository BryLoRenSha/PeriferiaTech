package com.perifiriatech.periferiatech.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImageUploadResponseDTO {
    private String url;
    private String publicId;
}
