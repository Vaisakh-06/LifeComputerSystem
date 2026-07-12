package com.LifeComputerSystems.demo.dto.request;

import com.LifeComputerSystems.demo.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class UserRequest {
    @NotBlank(message = "Username is required")
    private String username;

    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private String email;
    private String phone;

    @NotNull(message = "Role is required")
    private Role role;

    private String department;
    private String designation;
    private BigDecimal baseSalary;
    private BigDecimal overtimeRate;
    private LocalDate joiningDate;
}
