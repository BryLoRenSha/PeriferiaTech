package com.perifiriatech.periferiatech.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginUserDTO {
    String username;
    String password;
}
