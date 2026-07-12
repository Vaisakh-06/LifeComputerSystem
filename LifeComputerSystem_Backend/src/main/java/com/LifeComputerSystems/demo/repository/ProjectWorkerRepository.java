package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.ProjectWorker;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectWorkerRepository extends JpaRepository<ProjectWorker, Long> {
    List<ProjectWorker> findByProjectId(Long projectId);
    List<ProjectWorker> findByUserId(Long userId);
    void deleteByProjectIdAndUserId(Long projectId, Long userId);
    boolean existsByProjectIdAndUserId(Long projectId, Long userId);
}
