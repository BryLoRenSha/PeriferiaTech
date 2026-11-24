package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.models.User;

import java.util.List;

public interface UserServices {
    List<User> findByName(String name);
    User createUser(User user);
    User updateUser(User user, Long id);
    void deleteById(Long id);
}
