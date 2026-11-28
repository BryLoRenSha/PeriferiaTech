package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.dto.*;
import com.perifiriatech.periferiatech.models.User;

import java.util.List;

public interface UserServices {
    List<User> findByName(String name);

    UserResponseDto createUser(CreateUserRequestDto createUserRequestDto);
    UserResponseDto updateUser(UpdateUserDTO updateUserDTO, Long id);
    void deleteById(Long id);



}
