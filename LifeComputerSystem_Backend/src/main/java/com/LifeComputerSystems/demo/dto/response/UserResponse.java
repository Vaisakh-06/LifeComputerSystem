package com.LifeComputerSystems.demo.dto.response;

import com.LifeComputerSystems.demo.enums.Role;
import com.LifeComputerSystems.demo.model.User;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class UserResponse {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private String department;
    private String designation;
    private BigDecimal baseSalary;
    private BigDecimal overtimeRate;
    private LocalDate joiningDate;
    private Boolean isActive;
    private String avatarUrl;
    private LocalDateTime createdAt;

    public static UserResponse from(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .department(user.getDepartment())
                .designation(user.getDesignation())
                .baseSalary(user.getBaseSalary())
                .overtimeRate(user.getOvertimeRate())
                .joiningDate(user.getJoiningDate())
                .isActive(user.getIsActive())
                .avatarUrl(user.getAvatarUrl())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
