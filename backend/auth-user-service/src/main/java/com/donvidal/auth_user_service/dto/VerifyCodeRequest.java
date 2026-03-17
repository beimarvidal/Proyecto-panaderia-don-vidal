package com.donvidal.auth_user_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VerifyCodeRequest {
    private String username;
    private String code;
    private boolean trustedDevice;
}