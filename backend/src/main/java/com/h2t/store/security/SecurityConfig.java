package com.h2t.store.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setContentType("application/json;charset=UTF-8");
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.getWriter().write("{\"success\":false,\"message\":\"Yêu cầu xác thực JWT hợp lệ để truy cập tài nguyên này\",\"data\":null}");
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setContentType("application/json;charset=UTF-8");
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.getWriter().write("{\"success\":false,\"message\":\"Bạn không có quyền truy cập chức năng quản trị (Yêu cầu quyền ADMIN)\",\"data\":null}");
                })
            )
            .authorizeHttpRequests(auth -> auth
                // Quản trị viên: yêu cầu quyền ADMIN
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // Yêu cầu xác thực với giỏ hàng và lịch sử đơn hàng cá nhân (JWT)
                .requestMatchers("/api/cart/**", "/api/orders/my-orders", "/api/orders/receive-all").authenticated()
                // Cho phép công khai: auth API, products browsing API, categories API, tạo đơn & tra cứu đơn hàng, đánh giá sản phẩm
                .requestMatchers(
                    "/api/auth/**",
                    "/api/products/**",
                    "/api/categories/**",
                    "/api/orders/track/**",
                    "/api/orders",
                    "/api/orders/*",
                    "/api/orders/*/received",
                    "/api/reviews/**",
                    "/api/wishlist/**",
                    "/api/support/**",
                    "/api/ai-chat/**",
                    "/api/stock-alerts/**",
                    "/api/upload/**",
                    "/uploads/**",
                    "/h2-console/**",
                    "/error"
                ).permitAll()
                // Mọi request còn lại yêu cầu đăng nhập
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
            .headers(headers -> headers.frameOptions(frame -> frame.disable()));

        return http.build();
    }
}
