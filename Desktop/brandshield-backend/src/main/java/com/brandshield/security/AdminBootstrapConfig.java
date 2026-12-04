package com.brandshield.security;

import com.brandshield.user.entity.Role;
import com.brandshield.user.entity.User;
import com.brandshield.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminBootstrapConfig implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapConfig.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:cyberonixsolutions@gmail.com}")
    private String adminEmail;

    @Value("${app.admin.password:FCT@2026}")
    private String adminPassword;

    public AdminBootstrapConfig(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureAdminUserExists();
    }

    @Transactional
    public void ensureAdminUserExists() {
        String normalizedEmail = adminEmail.trim().toLowerCase();
        User admin = userRepository.findByEmail(normalizedEmail).orElseGet(User::new);

        boolean isNew = admin.getId() == null;
        if (isNew) {
            admin.setFullName("CyberOnix Admin");
            admin.setEmail(normalizedEmail);
        }

        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        admin.setEmailVerified(true);

        if (isNew || !passwordEncoder.matches(adminPassword, admin.getPassword())) {
            admin.setPassword(passwordEncoder.encode(adminPassword));
        }

        userRepository.save(admin);
        log.info("Verified fixed administrator account: {}", normalizedEmail);
    }
}
