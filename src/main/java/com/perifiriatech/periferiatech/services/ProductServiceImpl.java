package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.AdminProductResponseDTO;
import com.perifiriatech.periferiatech.dto.AdminRequestDTO;
import com.perifiriatech.periferiatech.dto.ImageUploadResponseDTO;
import com.perifiriatech.periferiatech.dto.ProductResponseDTO;
import com.perifiriatech.periferiatech.models.ImageProduct;
import com.perifiriatech.periferiatech.models.Product;
import com.perifiriatech.periferiatech.repositories.ProductRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class ProductServiceImpl implements ProductService {
    @Autowired
    ProductRepository productRepository;
    @Autowired
    ImgStorageService imgStorageService;

    @Override
    public List<AdminProductResponseDTO> findAllProducts(String name) {
        List<Product> products = new ArrayList<>();
        if (name != null && !name.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCase(name);
        } else {
            products = productRepository.findAll();
        }
        return products.stream().map(
                p -> AdminProductResponseDTO.builder()
                        .id(p.getId())
                        .images(p.getImages().stream().map(i -> ImageUploadResponseDTO.builder().url(i.getUrl()).publicId(i.getPublicId()).build()).toList())
                        .name(p.getName())
                        .description(p.getDescription())
                        .price(p.getPrice())
                        .quantity(p.getQuantity())
                        .productCategory(p.getCategory())
                        .active(p.isActive())
                        .createdAt(p.getCreatedAt())
                        .updatedAt(p.getUpdatedAt())
                        .build()
        ).toList();

    }

    @Override
    public List<ProductResponseDTO> findAllProductsUser(String name) {
        List<Product> products = new ArrayList<>();

        if (name != null && !name.isBlank()) {
            products = productRepository.findByActiveTrueAndNameContainingIgnoreCase(name);

        } else {
            products = productRepository.findByActiveTrue();
        }


        return products.stream()
                .map(product -> ProductResponseDTO.builder()
                        .id(product.getId())
                        .name(product.getName())
                        .description(product.getDescription())
                        .price(product.getPrice())
                        .category(product.getCategory())
                        .quantity(product.getQuantity())
                        .images(product.getImages().stream().map(ImageProduct::getUrl).toList())
                        .build())
                .toList();

    }

    @Override
    public ProductResponseDTO findProductByIdUser(Long id) {
         Product getProduct= productRepository.findByIdAndActiveTrue(id)
                 .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND));
         return ProductResponseDTO.builder()
                 .id(getProduct.getId())
                 .category(getProduct.getCategory())
                 .description(getProduct.getDescription())
                 .name(getProduct.getName())
                 .price(getProduct.getPrice())
                 .quantity(getProduct.getQuantity())
                 .images(getProduct.getImages().stream().map(ImageProduct::getPublicId).toList())
                 .build();
    }


    @Override
    public AdminProductResponseDTO createProduct(AdminRequestDTO adminRequestDTO) {
        Product getProduct = new Product();
        getProduct.setName(adminRequestDTO.getName());
        getProduct.setDescription(adminRequestDTO.getDescription());
        getProduct.setPrice(adminRequestDTO.getPrice());
        getProduct.setQuantity(adminRequestDTO.getQuantity());
        getProduct.setActive(adminRequestDTO.isActive());
        getProduct.setCategory(adminRequestDTO.getCategory());
        getProduct.getImages().clear();
        imageToProduct(adminRequestDTO.getImages(), getProduct);

        Product productSaver = productRepository.save(getProduct);
        return toAdminResponse(productSaver, adminRequestDTO);
    }

    @Transactional
    @Override
    public AdminProductResponseDTO updateProduct(AdminRequestDTO adminRequestDTO, Long id) {
        Product getProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        List<String> viejas = getProduct.getImages().stream().map(ImageProduct::getPublicId).toList();

        getProduct.setName(adminRequestDTO.getName());
        getProduct.setPrice(adminRequestDTO.getPrice());
        getProduct.setDescription(adminRequestDTO.getDescription());
        getProduct.setQuantity(adminRequestDTO.getQuantity());
        getProduct.setCategory(adminRequestDTO.getCategory());
        getProduct.setActive(adminRequestDTO.isActive());
        List<String> nuevas = adminRequestDTO.getImages() == null ? List.of() : adminRequestDTO.getImages().stream().map(ImageUploadResponseDTO::getPublicId).toList();
        getProduct.getImages().clear();
        imageToProduct(adminRequestDTO.getImages(), getProduct);
        Product productSaver = productRepository.save(getProduct);
        for (String vieja : viejas) {
            if (!nuevas.contains(vieja)) {
                try {
                    imgStorageService.deleteImg(vieja);
                } catch (Exception e) {
                    log.warn("No se pudo eliminar la imagen {} de Cloudinary: {}", vieja, e.getMessage());
                }
            }
        }
        return toAdminResponse(productSaver, adminRequestDTO);
    }


    @Transactional
    @Override
    public void deleteProduct(Long id) {
        Product getProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));

        List<String> getPublicId = getProduct.getImages().stream().map(ImageProduct::getPublicId).toList();
        productRepository.delete(getProduct);
        for (String publicId : getPublicId) {
            try {
                imgStorageService.deleteImg(publicId);
            } catch (Exception e) {
                log.warn("No se pudo eliminar la imagen {} de Cloudinary: {}", publicId, e.getMessage());
            }
        }
    }


    private void imageToProduct(List<ImageUploadResponseDTO> uploadResponseDTO, Product product) {
        if (uploadResponseDTO == null) {
            return;
        } else {
            for (ImageUploadResponseDTO imageUploadResponseDTO : uploadResponseDTO) {
                ImageProduct imageProduct = new ImageProduct();
                imageProduct.setUrl(imageUploadResponseDTO.getUrl());
                imageProduct.setPublicId(imageUploadResponseDTO.getPublicId());
                imageProduct.setProduct(product);
                product.getImages().add(imageProduct);
            }
        }
    }

    public AdminProductResponseDTO toAdminResponse(Product product, AdminRequestDTO adminRequestDTO) {
        return AdminProductResponseDTO.builder()
                .id(product.getId())
                .images(product.getImages().stream().map(i -> ImageUploadResponseDTO.builder().url(i.getUrl()).publicId(i.getPublicId()).build()).toList())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .quantity(product.getQuantity())
                .productCategory(product.getCategory())
                .active(product.isActive())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

}


