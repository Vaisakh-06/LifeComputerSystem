package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.dto.request.UserRequest;
import com.LifeComputerSystems.demo.dto.response.UserResponse;
import com.LifeComputerSystems.demo.enums.Role;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    public List<UserResponse> getActiveUsers() {
        return userRepository.findByIsActiveTrue().stream().map(UserResponse::from).toList();
    }

    public List<UserResponse> getUsersByRole(Role role) {
        return userRepository.findByRoleAndIsActiveTrue(role).stream().map(UserResponse::from).toList();
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse createUser(UserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (request.getEmail() != null && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .username(request.getUsername())
                .passwordHash(passwordEncoder.encode(request.getPassword() != null ? request.getPassword() : "changeme123"))
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .role(request.getRole())
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .baseSalary(request.getBaseSalary())
                .overtimeRate(request.getOvertimeRate())
                .joiningDate(request.getJoiningDate())
                .isActive(true)
                .build();

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setRole(request.getRole());
        user.setDepartment(request.getDepartment());
        user.setDesignation(request.getDesignation());
        user.setBaseSalary(request.getBaseSalary());
        user.setOvertimeRate(request.getOvertimeRate());
        user.setJoiningDate(request.getJoiningDate());

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void toggleUserStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
    }

    public long countActiveUsers() {
        return userRepository.countByIsActiveTrue();
    }

    public long countByRole(Role role) {
        return userRepository.countByRoleAndIsActiveTrue(role);
    }
}
