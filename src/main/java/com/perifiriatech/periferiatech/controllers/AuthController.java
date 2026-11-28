package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.CreateUserRequestDto;
import com.perifiriatech.periferiatech.dto.LoginResponseDTO;
import com.perifiriatech.periferiatech.dto.LoginUserDTO;
import com.perifiriatech.periferiatech.dto.UserResponseDto;
import com.perifiriatech.periferiatech.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthService authService;

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponseDto signup (@Valid @RequestBody CreateUserRequestDto createUserRequestDto) {
        return authService.registerUser(createUserRequestDto);
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public LoginResponseDTO login (@RequestBody LoginUserDTO loginUserDTO) {
        return authService.login(loginUserDTO);
    }
}
