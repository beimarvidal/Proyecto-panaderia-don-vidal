package com.donvidal.auth_user_service.service;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.entity.User;
import com.donvidal.auth_user_service.repository.UserRepository;
import com.donvidal.auth_user_service.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final TwoFactorService twoFactorService;

    // PASO 1: LOGIN NORMAL
    public LoginStepResponse login(LoginRequest request) {

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!Boolean.TRUE.equals(user.getActivo())) {
            throw new RuntimeException("Usuario inactivo");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Credenciales incorrectas");
        }

        // generar código 2FA
        twoFactorService.generateCode(user.getUsername());

        return new LoginStepResponse(
                true,
                user.getUsername(),
                "Se generó un código de verificación"
        );
    }

    // PASO 2: VERIFICAR CÓDIGO
    public AuthResponse verifyCode(VerifyCodeRequest request) {

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        boolean validCode = twoFactorService.verifyCode(
                request.getUsername(),
                request.getCode()
        );

        if (!validCode) {
            throw new RuntimeException("Código inválido o expirado");
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(token, user.getUsername());
    }
}