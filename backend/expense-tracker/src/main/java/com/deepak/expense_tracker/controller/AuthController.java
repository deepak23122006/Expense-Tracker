
package com.deepak.expense_tracker.controller;

import com.deepak.expense_tracker.service.AuthService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // REGISTER API
    @PostMapping("/register")
    public Map<String, String> register(
            @RequestBody RegisterRequest request) {

        return authService.register(
                request.name(),
                request.email(),
                request.password()
        );
    }

    // LOGIN API
    @PostMapping("/login")
    public Map<String, String> login(
            @RequestBody LoginRequest request) {

        return authService.login(
                request.email(),
                request.password()
        );
    }

    public record RegisterRequest(
            String name,
            String email,
            String password
    ) {}

    public record LoginRequest(
            String email,
            String password
    ) {}
}
