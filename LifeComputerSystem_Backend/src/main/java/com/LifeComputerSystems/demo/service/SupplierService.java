package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Supplier;
import com.LifeComputerSystems.demo.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public List<Supplier> getAll() { return supplierRepository.findByIsActiveTrue(); }

    public Supplier getById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
    }

    @Transactional
    public Supplier create(Supplier supplier) {
        return supplierRepository.save(supplier);
    }

    @Transactional
    public Supplier update(Long id, Supplier updated) {
        Supplier s = getById(id);
        s.setName(updated.getName());
        s.setPhone(updated.getPhone());
        s.setEmail(updated.getEmail());
        s.setVatNumber(updated.getVatNumber());
        return supplierRepository.save(s);
    }

    @Transactional
    public void deactivate(Long id) {
        Supplier s = getById(id);
        s.setIsActive(false);
        supplierRepository.save(s);
    }
}
