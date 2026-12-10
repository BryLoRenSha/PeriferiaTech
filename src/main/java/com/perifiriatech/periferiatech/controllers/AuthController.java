package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.*;
import com.perifiriatech.periferiatech.models.RefreshToken;
import com.perifiriatech.periferiatech.security.JwtUtil;
import com.perifiriatech.periferiatech.services.AuthService;
import com.perifiriatech.periferiatech.services.RefreshTokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    private AuthService authService;
    @Autowired
    private RefreshTokenService refreshTokenService;
    @Autowired
    JwtUtil jwtUtil;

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

    @PostMapping("/refreshToken")
    public LoginResponseDTO refreshToken(@RequestBody  RefreshTokenRequestDTO refreshTokenRequestDTO){
        return refreshTokenService.findByToken(refreshTokenRequestDTO.getRefreshToken())
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUserInfo)
                .map(userInfo -> {
                    String accessToken = jwtUtil.generateToken(userInfo.getUsername(), userInfo.getRole().name());
                    return LoginResponseDTO.builder()
                            .token(accessToken)
                            .refreshToken(refreshTokenRequestDTO.getRefreshToken())
                            .build();
                }).orElseThrow(()-> new BadCredentialsException("refresh token no se encuentra en la base de datos"));

    }
}
