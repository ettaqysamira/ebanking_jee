package org.exemple.ebanking_backend.security.controllers;

import lombok.AllArgsConstructor;
import org.exemple.ebanking_backend.security.entities.AppUser;
import org.exemple.ebanking_backend.security.jwt.JwtUtil;
import org.exemple.ebanking_backend.security.services.SecurityService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/auth")
@CrossOrigin("*")
@AllArgsConstructor
public class AuthController {
    private AuthenticationManager authenticationManager;
    private JwtUtil jwtUtil;
    private SecurityService securityService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, password)
        );

        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        String jwt = jwtUtil.generateToken(username, roles);

        Map<String, Object> response = new HashMap<>();
        response.put("accessToken", jwt);
        response.put("username", username);
        response.put("roles", roles);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/profile")
    public ResponseEntity<AppUser> profile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        AppUser appUser = securityService.loadUserByUsername(principal.getName());
        return ResponseEntity.ok(appUser);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            Principal principal,
            @RequestBody Map<String, String> request) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        try {
            securityService.changePassword(principal.getName(), oldPassword, newPassword);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Password changed successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
