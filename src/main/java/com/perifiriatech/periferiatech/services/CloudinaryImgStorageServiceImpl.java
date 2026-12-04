package com.perifiriatech.periferiatech.services;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.perifiriatech.periferiatech.dto.ImageUploadResponseDTO;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryImgStorageServiceImpl implements ImgStorageService {
    private final Cloudinary cloudinary;

    public CloudinaryImgStorageServiceImpl(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    @Override
    public ImageUploadResponseDTO uploadImg(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "no se puede subir una imagen vacia");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "debe subir una imagen valida");
        }

        try {
            Map<?,?> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder" , "periferiatech/products",
                            "resource_type", "image"
                    )
            );
            return new ImageUploadResponseDTO(
                    uploadResult.get("secure_url").toString(),
                    uploadResult.get("public_id").toString());
        }catch (IOException e){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error al cargar imagen");
        }

    }

    @Override
    public void deleteImg(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        }catch (IOException e){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error al eliminar imagen");
        }
    }
}
