package com.donvidal.auth_user_service.service;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TwoFactorService {

    private final Map<String, String> codeStorage = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> expirationStorage = new ConcurrentHashMap<>();

    public String generateCode(String username) {
        String code = String.format("%06d", new Random().nextInt(1000000));
        codeStorage.put(username, code);
        expirationStorage.put(username, LocalDateTime.now().plusMinutes(5));

        System.out.println("Código 2FA para " + username + ": " + code);

        return code;
    }

    public boolean verifyCode(String username, String code) {
        String savedCode = codeStorage.get(username);
        LocalDateTime expiration = expirationStorage.get(username);

        if (savedCode == null || expiration == null) {
            return false;
        }

        if (LocalDateTime.now().isAfter(expiration)) {
            codeStorage.remove(username);
            expirationStorage.remove(username);
            return false;
        }

        boolean valid = savedCode.equals(code);

        if (valid) {
            codeStorage.remove(username);
            expirationStorage.remove(username);
        }

        return valid;
    }
}