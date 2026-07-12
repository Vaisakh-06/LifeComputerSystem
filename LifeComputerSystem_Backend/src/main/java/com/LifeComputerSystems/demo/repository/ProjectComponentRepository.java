package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.ProjectComponent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectComponentRepository extends JpaRepository<ProjectComponent, Long> {
    @Query("SELECT pc FROM ProjectComponent pc LEFT JOIN FETCH pc.item i LEFT JOIN FETCH i.item LEFT JOIN FETCH i.itemCategory LEFT JOIN FETCH i.supplier WHERE pc.project.id = :projectId")
    List<ProjectComponent> findByProjectId(@Param("projectId") Long projectId);
}
