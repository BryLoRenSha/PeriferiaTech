package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.ImageUploadResponseDTO;
import org.springframework.web.multipart.MultipartFile;

public interface ImgStorageService {
    ImageUploadResponseDTO uploadImg(MultipartFile file);
    void deleteImg(String publicId);
}
