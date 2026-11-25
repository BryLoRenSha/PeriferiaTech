package com.perifiriatech.periferiatech.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UserResponseDto {
    private String username;
    private String email;
    private Instant createdAt;
    private Instant updatedAt;
}
