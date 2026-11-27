package com.smartagri.service;

import com.smartagri.dto.request.LoginRequest;
import com.smartagri.dto.request.RegisterRequest;
import com.smartagri.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse getCurrentUser(String email);
}
