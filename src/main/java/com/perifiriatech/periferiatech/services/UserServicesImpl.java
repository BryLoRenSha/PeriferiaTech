package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.models.User;
import com.perifiriatech.periferiatech.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserServicesImpl implements UserServices {

    @Autowired
    UserRepository userRepository;

    @Override
    public List<User> findByName(String name) {
        if(name != null && !name.isBlank()) {
            return userRepository.findByUsernameContaining(name);
        }else {
            return userRepository.findAll();
        }
    }

    @Override
    public User createUser(User user) {
        return userRepository.save(user);
    }

    @Override
    public User updateUser(User user, Long id) {
        User getUser = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        getUser.setUsername(user.getUsername());
        getUser.setPassword(user.getPassword());
        getUser.setEmail(user.getEmail());
        getUser.setActive(user.isActive());
        return userRepository.save(getUser);
    }

    @Override
    public void deleteById(Long id) {
        userRepository.deleteById(id);
    }
}
