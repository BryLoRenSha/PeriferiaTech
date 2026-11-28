package com.perifiriatech.periferiatech.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDTO {
    String username;
    String email;
    String token;
}
