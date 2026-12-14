package com.smartresale.backend.dto;

public record AuthResponse(
    String message,
    String fullName,
    String email
) {}