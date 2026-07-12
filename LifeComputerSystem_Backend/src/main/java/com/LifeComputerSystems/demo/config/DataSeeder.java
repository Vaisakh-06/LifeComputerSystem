package com.LifeComputerSystems.demo.config;

import com.LifeComputerSystems.demo.enums.Role;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .fullName("Admin")
                    .email("admin@lifecomputer.com")
                    .phone("+973 3368 5454")
                    .role(Role.ADMIN)
                    .department("Management")
                    .designation("Owner")
                    .baseSalary(new BigDecimal("5000.00"))
                    .overtimeRate(new BigDecimal("25.00"))
                    .joiningDate(LocalDate.of(2006, 1, 1))
                    .isActive(true)
                    .build();
            userRepository.save(admin);
            log.info("Admin user seeded: username=admin, password=admin123");
        }
    }
}
