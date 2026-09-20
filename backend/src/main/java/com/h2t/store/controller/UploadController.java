package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "*")
public class UploadController {

    private final Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();

    public UploadController() {
        try {
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }
        } catch (IOException e) {
            System.err.println("Không thể khởi tạo thư mục uploads: " + e.getMessage());
        }
    }

    /**
     * POST /api/upload
     * Upload 1 file ảnh
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadSingleFile(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "Host", defaultValue = "localhost:8080") String host
    ) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Vui lòng chọn file ảnh hợp lệ"));
        }

        try {
            String originalFileName = file.getOriginalFilename();
            String cleanName = originalFileName != null ? Paths.get(originalFileName).getFileName().toString() : "image.jpg";
            String extension = "";
            int dotIdx = cleanName.lastIndexOf('.');
            if (dotIdx >= 0) {
                extension = cleanName.substring(dotIdx);
            }
            String fileName = UUID.randomUUID().toString() + extension;
            Path targetLocation = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = "http://" + host + "/uploads/" + fileName;
            Map<String, Object> data = new HashMap<>();
            data.put("url", fileUrl);
            data.put("fileName", fileName);
            data.put("originalName", originalFileName);

            return ResponseEntity.ok(ApiResponse.success("Tải ảnh lên thành công", data));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Lỗi khi lưu trữ file ảnh: " + e.getMessage()));
        }
    }

    /**
     * POST /api/upload/multiple
     * Upload nhiều file ảnh cùng lúc
     */
    @PostMapping("/multiple")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> uploadMultipleFiles(
            @RequestParam("files") List<MultipartFile> files,
            @RequestHeader(value = "Host", defaultValue = "localhost:8080") String host
    ) {
        if (files == null || files.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Vui lòng chọn ít nhất 1 file ảnh"));
        }

        List<Map<String, Object>> uploadedList = new ArrayList<>();
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            try {
                String originalFileName = file.getOriginalFilename();
                String cleanName = originalFileName != null ? Paths.get(originalFileName).getFileName().toString() : "image.jpg";
                String extension = "";
                int dotIdx = cleanName.lastIndexOf('.');
                if (dotIdx >= 0) {
                    extension = cleanName.substring(dotIdx);
                }
                String fileName = UUID.randomUUID().toString() + extension;
                Path targetLocation = uploadDir.resolve(fileName);
                Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

                String fileUrl = "http://" + host + "/uploads/" + fileName;
                Map<String, Object> data = new HashMap<>();
                data.put("url", fileUrl);
                data.put("fileName", fileName);
                data.put("originalName", originalFileName);
                uploadedList.add(data);
            } catch (IOException e) {
                System.err.println("Lỗi upload 1 file: " + e.getMessage());
            }
        }

        return ResponseEntity.ok(ApiResponse.success("Tải danh sách ảnh thành công", uploadedList));
    }
}
