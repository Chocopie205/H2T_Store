package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.entity.Employee;
import com.h2t.store.service.EmployeeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    /**
     * GET /api/admin/employees
     * Lấy danh sách toàn bộ nhân viên
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Employee>>> getAllEmployees() {
        List<Employee> list = employeeService.getAllEmployees();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách nhân viên thành công", list));
    }

    /**
     * GET /api/admin/employees/{id}
     * Lấy chi tiết nhân viên theo mã
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Employee>> getEmployeeById(@PathVariable String id) {
        return employeeService.getEmployeeById(id)
                .map(e -> ResponseEntity.ok(ApiResponse.success("Lấy thông tin nhân viên thành công", e)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Không tìm thấy nhân viên")));
    }

    /**
     * POST /api/admin/employees
     * Thêm mới nhân viên vào hệ thống
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Employee>> createEmployee(@RequestBody Employee employee) {
        try {
            Employee created = employeeService.createEmployee(employee);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Thêm nhân viên mới thành công", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/admin/employees/{id}
     * Cập nhật thông tin, ca trực hoặc trạng thái nhân viên
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Employee>> updateEmployee(@PathVariable String id,
                                                               @RequestBody Map<String, Object> payload) {
        try {
            Employee updated = employeeService.updateEmployee(id, payload);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin nhân viên thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/admin/employees/{id}
     * Xóa nhân viên khỏi hệ thống
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable String id) {
        try {
            employeeService.deleteEmployee(id);
            return ResponseEntity.ok(ApiResponse.success("Xóa nhân viên thành công", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
