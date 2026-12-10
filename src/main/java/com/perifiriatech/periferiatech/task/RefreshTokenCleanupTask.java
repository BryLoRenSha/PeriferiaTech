package com.perifiriatech.periferiatech.task;

import com.perifiriatech.periferiatech.repositories.RefreshTokenRepository;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class RefreshTokenCleanupTask {
    private static final Logger log = LoggerFactory.getLogger(RefreshTokenCleanupTask.class);

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;


    @Scheduled(cron = "${jwt.cleanup-cron}")
    public void purgeExpiredTokens() {
        int deleted = refreshTokenRepository.deleteExpired(Instant.now());
        log.info("Limpieza de refresh tokens: {} eliminados", deleted);
    }
}
