package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.*;
import com.perifiriatech.periferiatech.models.Role;
import com.perifiriatech.periferiatech.models.User;
import com.perifiriatech.periferiatech.repositories.RefreshTokenRepository;
import com.perifiriatech.periferiatech.repositories.UserRepository;
import com.perifiriatech.periferiatech.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserServicesImpl implements UserServices {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Override
    public List<User> findByName(String name) {
        if (name != null && !name.isBlank()) {
            return userRepository.findByUsernameContaining(name);
        } else {
            return userRepository.findAll();
        }
    }

    @Override
    public UserResponseDto createUser(CreateUserRequestDto createUserRequestDto) {

        User user = new User();

        if (createUserRequestDto.getRole() == null) {
            user.setRole(Role.ROLE_USER);
        }

        user.setActive(true);
        user.setUsername(createUserRequestDto.getUsername());
        user.setEmail(createUserRequestDto.getEmail());
        user.setPassword(passwordEncoder.encode(createUserRequestDto.getPassword()));

        user.setRole(createUserRequestDto.getRole());


        User savedUser = userRepository.save(user);

        return UserResponseDto.builder()
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .createdAt(savedUser.getCreatedAt())
                .updatedAt(savedUser.getUpdatedAt())
                .build();
    }

    @Override
    public UserResponseDto updateUser(UpdateUserDTO updateUserDTO, Long id) {
        User getUser = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        getUser.setUsername(updateUserDTO.getUsername());
        userRepository.save(getUser);
        return UserResponseDto.builder()
                .username(getUser.getUsername())
                .email(getUser.getEmail())
                .createdAt(getUser.getCreatedAt())
                .updatedAt(getUser.getUpdatedAt())
                .build();
    }

    @Override
    public void deleteById(Long id) {
        refreshTokenRepository.deleteByUserInfoId(id);
        userRepository.deleteById(id);
    }


}
