package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.enums.LeaveStatus;
import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.LeaveRequest;
import com.LifeComputerSystems.demo.model.User;
import com.LifeComputerSystems.demo.repository.LeaveRequestRepository;
import com.LifeComputerSystems.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;

    public List<LeaveRequest> getAll() {
        return leaveRequestRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<LeaveRequest> getByUser(Long userId) {
        return leaveRequestRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<LeaveRequest> getByStatus(LeaveStatus status) {
        return leaveRequestRepository.findByStatusOrderByCreatedAtDesc(status);
    }

    @Transactional
    public LeaveRequest create(LeaveRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        request.setUser(user);
        request.setStatus(LeaveStatus.PENDING);
        return leaveRequestRepository.save(request);
    }

    @Transactional
    public LeaveRequest approve(Long id, Long approvedById) {
        LeaveRequest lr = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        User approver = userRepository.findById(approvedById)
                .orElseThrow(() -> new ResourceNotFoundException("Approver not found"));
        lr.setStatus(LeaveStatus.APPROVED);
        lr.setApprovedBy(approver);
        return leaveRequestRepository.save(lr);
    }

    @Transactional
    public LeaveRequest reject(Long id, Long approvedById) {
        LeaveRequest lr = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        User approver = userRepository.findById(approvedById)
                .orElseThrow(() -> new ResourceNotFoundException("Approver not found"));
        lr.setStatus(LeaveStatus.REJECTED);
        lr.setApprovedBy(approver);
        return leaveRequestRepository.save(lr);
    }

    public long countPending() {
        return leaveRequestRepository.countByStatus(LeaveStatus.PENDING);
    }
}
