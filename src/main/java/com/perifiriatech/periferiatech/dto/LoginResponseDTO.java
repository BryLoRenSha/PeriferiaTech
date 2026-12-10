package com.perifiriatech.periferiatech.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDTO {
    private String username;
    private String email;
    private String token;
    private String refreshToken;
}
