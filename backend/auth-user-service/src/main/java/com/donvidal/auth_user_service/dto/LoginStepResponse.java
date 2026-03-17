package com.donvidal.auth_user_service.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginStepResponse {
    private boolean requiresTwoFactor;
    private String username;
    private String message;
}