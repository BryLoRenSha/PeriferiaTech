package com.perifiriatech.periferiatech.repositories;

import com.perifiriatech.periferiatech.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findByUsernameContaining(String name);
}
