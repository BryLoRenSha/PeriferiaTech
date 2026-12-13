package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.CreateUserRequestDto;
import com.perifiriatech.periferiatech.dto.LoginResponseDTO;
import com.perifiriatech.periferiatech.dto.LoginUserDTO;
import com.perifiriatech.periferiatech.dto.UserResponseDto;
import com.perifiriatech.periferiatech.models.RefreshToken;
import com.perifiriatech.periferiatech.models.Role;
import com.perifiriatech.periferiatech.models.User;
import com.perifiriatech.periferiatech.repositories.UserRepository;
import com.perifiriatech.periferiatech.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthServiceImpl implements AuthService{
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RefreshTokenService refreshTokenService;
    @Override
    public UserResponseDto registerUser(CreateUserRequestDto createUserRequestDto) {
        if (userRepository.existsByUsername(createUserRequestDto.getUsername()) || userRepository.existsByEmail(createUserRequestDto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }


        User user = new User();
        user.setRole(Role.ROLE_USER);
        user.setUsername(createUserRequestDto.getUsername());
        user.setEmail(createUserRequestDto.getEmail());
        user.setPassword(passwordEncoder.encode(createUserRequestDto.getPassword()));
        user.setActive(true);



        // Self signup is public, so it must never honor the requested role.
        // Admins are created only through the admin-protected POST /api/users.
        User savedUser = userRepository.save(user);
        return UserResponseDto.builder()
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .createdAt(savedUser.getCreatedAt())
                .updatedAt(savedUser.getUpdatedAt())
                .build();
    }

    @Override
    public LoginResponseDTO login(LoginUserDTO loginUserDTO) {
        User existingUser = userRepository.findByUsername(loginUserDTO.getUsername())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "usuario o contrasena incorrecta"));

        if (!passwordEncoder.matches(loginUserDTO.getPassword(), existingUser.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "usuario o contrasena incorrecta");
        }

        String token = jwtUtil.generateToken(existingUser.getUsername(), existingUser.getRole().name());
        RefreshToken uidToken = refreshTokenService.createRefreshToken(existingUser.getUsername());
        return LoginResponseDTO.builder()
                .email(existingUser.getEmail())
                .username(existingUser.getUsername())
                .token(token)
                .refreshToken(uidToken.getToken())
                .build();

    }
}
