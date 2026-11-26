package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.dto.CreateUserRequestDto;
import com.perifiriatech.periferiatech.dto.UpdateUserDTO;
import com.perifiriatech.periferiatech.dto.UserResponseDto;
import com.perifiriatech.periferiatech.models.User;
import com.perifiriatech.periferiatech.services.UserServicesImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    UserServicesImpl userServices;

    @GetMapping()
    public List<User> findAll(@RequestParam(required = false) String name) {
        return userServices.findByName(name);
    }

    @PostMapping()
    @ResponseStatus(HttpStatus.OK)
    public UserResponseDto createUser(@Valid @RequestBody CreateUserRequestDto createUserRequestDto) {
        return userServices.createUser(createUserRequestDto);
    }

    @PutMapping("/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public UserResponseDto updateUser(@RequestBody UpdateUserDTO updateUserDTO, @PathVariable Long userId) {
        return userServices.updateUser(updateUserDTO, userId);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteUser(@PathVariable Long userId) {
        userServices.deleteById(userId);
    }
}
