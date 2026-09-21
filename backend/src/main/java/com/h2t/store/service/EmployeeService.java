package com.h2t.store.service;

import com.h2t.store.entity.Employee;
import com.h2t.store.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Employee> getEmployeeById(String id) {
        return employeeRepository.findById(id);
    }

    @Transactional
    public Employee createEmployee(Employee employee) {
        if (employee.getName() == null || employee.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Họ và tên nhân viên không được để trống");
        }
        if (employee.getEmail() == null || employee.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email nhân viên không được để trống");
        }
        if (employee.getId() == null || employee.getId().trim().isEmpty()) {
            long count = employeeRepository.count() + 1;
            String generatedId = String.format("NV-%03d", count);
            while (employeeRepository.existsById(generatedId)) {
                count++;
                generatedId = String.format("NV-%03d", count);
            }
            employee.setId(generatedId);
        }
        return employeeRepository.save(employee);
    }

    @Transactional
    public Employee updateEmployee(String id, Map<String, Object> payload) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy nhân viên với mã: " + id));

        if (payload.containsKey("name") && payload.get("name") != null) {
            employee.setName(payload.get("name").toString().trim());
        }
        if (payload.containsKey("email") && payload.get("email") != null) {
            employee.setEmail(payload.get("email").toString().trim());
        }
        if (payload.containsKey("phone") && payload.get("phone") != null) {
            employee.setPhone(payload.get("phone").toString().trim());
        }
        if (payload.containsKey("role") && payload.get("role") != null) {
            employee.setRole(payload.get("role").toString().trim());
        }
        if (payload.containsKey("department") && payload.get("department") != null) {
            employee.setDepartment(payload.get("department").toString().trim());
        }
        if (payload.containsKey("shift") && payload.get("shift") != null) {
            employee.setShift(payload.get("shift").toString().trim());
        }
        if (payload.containsKey("status") && payload.get("status") != null) {
            employee.setStatus(payload.get("status").toString().trim());
        }
        if (payload.containsKey("rating") && payload.get("rating") != null) {
            employee.setRating(payload.get("rating").toString().trim());
        }

        return employeeRepository.save(employee);
    }

    @Transactional
    public void deleteEmployee(String id) {
        if (!employeeRepository.existsById(id)) {
            throw new IllegalArgumentException("Không tìm thấy nhân viên với mã: " + id);
        }
        employeeRepository.deleteById(id);
    }
}
