package com.donvidal.auth_user_service.controller;

import com.donvidal.auth_user_service.dto.*;
import com.donvidal.auth_user_service.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // LOGIN PASO 1
    @PostMapping("/login")
    public LoginStepResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // LOGIN PASO 2
    @PostMapping("/verify-code")
    public AuthResponse verifyCode(@RequestBody VerifyCodeRequest request) {
        return authService.verifyCode(request);
    }
}