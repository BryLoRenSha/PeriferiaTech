package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.ImageUploadResponseDTO;
import com.perifiriatech.periferiatech.services.ImgStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/image")
public class AdminImgController {
    @Autowired
    private ImgStorageService imgStorageService;

    @PostMapping()
    @ResponseStatus(HttpStatus.OK)
    public ImageUploadResponseDTO uploadImg(@RequestParam MultipartFile file) {
        return imgStorageService.uploadImg(file);
    }
}
