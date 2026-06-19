package org.exemple.ebanking_backend.security.services;

import org.exemple.ebanking_backend.security.entities.AppRole;
import org.exemple.ebanking_backend.security.entities.AppUser;

import java.util.List;

public interface SecurityService {
    AppUser saveNewUser(AppUser appUser);
    AppRole saveNewRole(AppRole appRole);
    void addRoleToUser(String username, String roleName);
    void removeRoleFromUser(String username, String roleName);
    AppUser loadUserByUsername(String username);
    List<AppUser> listUsers();
    void changePassword(String username, String oldPassword, String newPassword);
}
