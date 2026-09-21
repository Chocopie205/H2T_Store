package com.h2t.store.repository;

import com.h2t.store.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, String> {
    List<Employee> findAllByOrderByCreatedAtDesc();
    boolean existsByEmail(String email);
}
