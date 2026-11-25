package com.perifiriatech.periferiatech.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CreateUserRequestDto {
    private String username;
    private String email;
    private String password;
}
