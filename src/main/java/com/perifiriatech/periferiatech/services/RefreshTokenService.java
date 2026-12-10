package com.perifiriatech.periferiatech.services;

import com.perifiriatech.periferiatech.models.RefreshToken;
import com.perifiriatech.periferiatech.repositories.RefreshTokenRepository;

import java.sql.Ref;
import java.util.Optional;

public interface RefreshTokenService{
    RefreshToken createRefreshToken(String username);
    Optional<RefreshToken> findByToken(String token);
    RefreshToken verifyExpiration (RefreshToken token);
}
