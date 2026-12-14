package com.smartresale.backend.controller;

import com.smartresale.backend.dto.AuthResponse;
import com.smartresale.backend.dto.LoginRequest;
import com.smartresale.backend.dto.RegisterRequest;
import com.smartresale.backend.entity.UserAccount;
import com.smartresale.backend.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest servletRequest) {

        UserAccount user = authService.register(request);

        HttpSession session = servletRequest.getSession(true);
        session.setAttribute("USER_ID", user.getId());

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(new AuthResponse(
                "Registration successful",
                user.getFullName(),
                user.getEmail()
            ));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest) {

        UserAccount user = authService.login(
            request.email(),
            request.password()
        );

        HttpSession oldSession = servletRequest.getSession(false);

        if (oldSession != null) {
            oldSession.invalidate();
        }

        HttpSession newSession = servletRequest.getSession(true);
        newSession.setAttribute("USER_ID", user.getId());

        return ResponseEntity.ok(
            new AuthResponse(
                "Login successful",
                user.getFullName(),
                user.getEmail()
            )
        );
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(HttpSession session) {

        Object userId = session.getAttribute("USER_ID");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Please log in"));
        }

        return ResponseEntity.ok(
            Map.of(
                "userId", userId,
                "message", "User session is active"
            )
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        return ResponseEntity.ok(
            Map.of("message", "Logout successful")
        );
    }
}