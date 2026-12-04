package com.brandshield.auth.dto;

public record AuthResponse(
    String accessToken,
    String tokenType,
    long expiresIn,
    UserResponse user,
    boolean otpRequired,
    String message
) {
    public AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
        this(accessToken, tokenType, expiresIn, user, false, null);
    }

    public AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user, boolean otpRequired) {
        this(accessToken, tokenType, expiresIn, user, otpRequired, null);
    }
}
