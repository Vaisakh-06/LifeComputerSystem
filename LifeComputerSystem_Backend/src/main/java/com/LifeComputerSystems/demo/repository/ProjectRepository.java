package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.enums.ProjectStatus;
import com.LifeComputerSystems.demo.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.customer ORDER BY p.createdAt DESC")
    List<Project> findAllByOrderByCreatedAtDesc();

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.customer WHERE p.status = :status ORDER BY p.createdAt DESC")
    List<Project> findByStatusOrderByCreatedAtDesc(@Param("status") ProjectStatus status);

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.customer WHERE p.id = :id")
    Optional<Project> findByIdWithCustomer(@Param("id") Long id);

    long countByStatus(ProjectStatus status);
}
