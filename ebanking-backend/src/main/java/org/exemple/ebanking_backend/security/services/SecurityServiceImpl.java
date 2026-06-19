package org.exemple.ebanking_backend.security.services;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.exemple.ebanking_backend.security.entities.AppRole;
import org.exemple.ebanking_backend.security.entities.AppUser;
import org.exemple.ebanking_backend.security.repositories.AppRoleRepository;
import org.exemple.ebanking_backend.security.repositories.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@AllArgsConstructor
@Slf4j
public class SecurityServiceImpl implements SecurityService {
    private AppUserRepository appUserRepository;
    private AppRoleRepository appRoleRepository;
    private PasswordEncoder passwordEncoder;

    @Override
    public AppUser saveNewUser(AppUser appUser) {
        log.info("Saving new user: {}", appUser.getUsername());
        appUser.setPassword(passwordEncoder.encode(appUser.getPassword()));
        return appUserRepository.save(appUser);
    }

    @Override
    public AppRole saveNewRole(AppRole appRole) {
        log.info("Saving new role: {}", appRole.getRoleName());
        return appRoleRepository.save(appRole);
    }

    @Override
    public void addRoleToUser(String username, String roleName) {
        log.info("Adding role {} to user {}", roleName, username);
        AppUser appUser = loadUserByUsername(username);
        AppRole appRole = appRoleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));
        if (!appUser.getRoles().contains(appRole)) {
            appUser.getRoles().add(appRole);
        }
    }

    @Override
    public void removeRoleFromUser(String username, String roleName) {
        log.info("Removing role {} from user {}", roleName, username);
        AppUser appUser = loadUserByUsername(username);
        AppRole appRole = appRoleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));
        appUser.getRoles().remove(appRole);
    }

    @Override
    public AppUser loadUserByUsername(String username) {
        return appUserRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    @Override
    public List<AppUser> listUsers() {
        return appUserRepository.findAll();
    }

    @Override
    public void changePassword(String username, String oldPassword, String newPassword) {
        AppUser appUser = loadUserByUsername(username);
        if (!passwordEncoder.matches(oldPassword, appUser.getPassword())) {
            throw new RuntimeException("Old password is incorrect");
        }
        appUser.setPassword(passwordEncoder.encode(newPassword));
        appUserRepository.save(appUser);
    }
}
