package com.perifiriatech.periferiatech.controllers;

import com.perifiriatech.periferiatech.models.User;
import com.perifiriatech.periferiatech.services.UserServicesImpl;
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
    public User createUser(@RequestBody User user) {
        return userServices.createUser(user);
    }

    @PutMapping("/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public User updateUser(@RequestBody User user, @PathVariable Long userId) {
        return userServices.updateUser(user, userId);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.OK)
    public void deleteUser(@PathVariable Long userId) {
        userServices.deleteById(userId);
    }
}
