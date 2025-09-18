package com.zra.backend.controller;

import com.zra.backend.config.JwtUtil;
import com.zra.backend.dto.LoginRequest;
import com.zra.backend.dto.LoginResponse;
import com.zra.backend.dto.UserDto;
import com.zra.backend.entity.User;
import com.zra.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class AuthController {
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );
            
            User user = (User) authentication.getPrincipal();
            
            if (!user.isEnabled()) {
                return ResponseEntity.badRequest()
                    .body(new LoginResponse(false, "Account is inactive"));
            }
            
            // Generate JWT token with user details
            Map<String, Object> claims = new HashMap<>();
            claims.put("id", user.getId());
            claims.put("role", user.getRole().name());
            claims.put("department", user.getDepartment());
            
            String token = jwtUtil.generateToken(user, claims);
            
            // Convert to DTO (without password)
            UserDto userDto = userService.getUserByUsername(user.getUsername()).orElse(null);
            
            return ResponseEntity.ok(new LoginResponse(true, token, userDto));
            
        } catch (AuthenticationException e) {
            return ResponseEntity.badRequest()
                .body(new LoginResponse(false, "Invalid credentials"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(new LoginResponse(false, "Internal server error"));
        }
    }
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "OK");
        response.put("message", "ZRA Spring Boot API Server is running");
        return ResponseEntity.ok(response);
    }
}
