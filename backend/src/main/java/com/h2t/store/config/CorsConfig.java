package com.h2t.store.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;
import java.util.List;

/**
 * Cấu hình CORS cho phép Frontend tĩnh độc lập (Live Server cổng 5500, v.v.)
 * giao tiếp với Backend Spring Boot trên toàn bộ /api/**
 */
@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // Cấu hình linh hoạt các origin của Frontend Dev Server (cổng 5500, 5501, 3000...)
        config.addAllowedOriginPattern("http://localhost:*");
        config.addAllowedOriginPattern("http://127.0.0.1:*");
        config.addAllowedOriginPattern("http://localhost");
        config.addAllowedOriginPattern("http://127.0.0.1");

        // Cho phép gửi credentials (cookies, auth headers)
        config.setAllowCredentials(true);

        // Cho phép các method chuẩn
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        // Cho phép các header cần thiết (bao gồm Authorization, Cache-Control, Pragma và wildcard)
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With", "Cache-Control", "Pragma", "Expires"));
        config.addAllowedHeader("*");

        // Expose headers
        config.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));

        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        source.registerCorsConfiguration("/uploads/**", config);

        return new CorsFilter(source);
    }
}
