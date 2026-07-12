package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.Role;
import com.LifeComputerSystems.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    List<User> findByRoleAndIsActiveTrue(Role role);
    List<User> findByIsActiveTrue();
    long countByIsActiveTrue();
    long countByRoleAndIsActiveTrue(Role role);
}
