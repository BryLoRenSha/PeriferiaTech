package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.CreateUserRequestDto;
import com.perifiriatech.periferiatech.dto.LoginResponseDTO;
import com.perifiriatech.periferiatech.dto.LoginUserDTO;
import com.perifiriatech.periferiatech.dto.UserResponseDto;
import org.springframework.stereotype.Service;

public interface AuthService {
    UserResponseDto registerUser(CreateUserRequestDto createUserRequestDto);
    LoginResponseDTO login(LoginUserDTO loginUserDTO);
}
