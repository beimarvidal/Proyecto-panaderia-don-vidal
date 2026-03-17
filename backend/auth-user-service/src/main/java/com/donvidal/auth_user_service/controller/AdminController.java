package com.donvidal.auth_user_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminController {

    @GetMapping("/api/admin/panel")
    public String panelAdmin() {
        return "Bienvenido al panel ADMIN de Don Vidal";
    }
}