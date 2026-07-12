package com.LifeComputerSystems.demo.service;

import com.LifeComputerSystems.demo.exception.ResourceNotFoundException;
import com.LifeComputerSystems.demo.model.Customer;
import com.LifeComputerSystems.demo.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public List<Customer> getAll() { return customerRepository.findByIsActiveTrue(); }

    public Customer getById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
    }

    public List<Customer> search(String query) { return customerRepository.searchCustomers(query); }

    @Transactional
    public Customer create(Customer customer) { return customerRepository.save(customer); }

    @Transactional
    public Customer update(Long id, Customer updated) {
        Customer c = getById(id);
        c.setName(updated.getName());
        c.setCompanyName(updated.getCompanyName());
        c.setPhone(updated.getPhone());
        c.setEmail(updated.getEmail());
        c.setAddress(updated.getAddress());
        c.setVatNumber(updated.getVatNumber());
        return customerRepository.save(c);
    }

    @Transactional
    public void deactivate(Long id) {
        Customer c = getById(id);
        c.setIsActive(false);
        customerRepository.save(c);
    }

    public long countActive() { return customerRepository.countByIsActiveTrue(); }
}
