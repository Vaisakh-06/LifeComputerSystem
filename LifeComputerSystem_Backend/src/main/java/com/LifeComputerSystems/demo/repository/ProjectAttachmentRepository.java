package com.LifeComputerSystems.demo.repository;

import com.LifeComputerSystems.demo.model.ProjectAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectAttachmentRepository extends JpaRepository<ProjectAttachment, Long> {
    List<ProjectAttachment> findByProjectId(Long projectId);
}
