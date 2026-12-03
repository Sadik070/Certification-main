package com.certification.exam_system.config;

import com.certification.exam_system.security.JwtAuthenticationFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter
    ) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(HttpMethod.OPTIONS, "/**")
                        .permitAll()

                        .requestMatchers("/api/auth/**")
                        .permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/certifications/**")
                        .permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/certification-categories/**")
                        .permitAll()

                        .requestMatchers("/api/certificates/verify/**")
                        .permitAll()

                        .requestMatchers("/api/test/admin")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/test/examiner")
                        .hasRole("EXAMINER")

                        .requestMatchers("/api/test/candidate")
                        .hasRole("CANDIDATE")

                        .requestMatchers("/api/candidates/*/documents/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/candidates/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/certification-categories/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/certifications/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/exam-sessions/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/exam-assignments/candidate/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/exam-assignments/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/questions/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/exam-session-questions/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/exam-attempts/**")
                        .hasRole("CANDIDATE")

                        .requestMatchers("/api/exam-answers/**")
                        .hasRole("CANDIDATE")

                        .requestMatchers("/api/exam-evaluations/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/exam-results/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/certificates/**")
                        .hasAnyRole("ADMIN", "CANDIDATE")

                        .requestMatchers("/api/examiners/**")
                        .hasRole("ADMIN")

                        .requestMatchers("/api/examiner-assignments/my-sessions")
                        .hasRole("EXAMINER")

                        .requestMatchers("/api/examiner-attempts/**")
                        .hasRole("EXAMINER")

                        .requestMatchers("/api/examiner-answers/**")
                        .hasRole("EXAMINER")

                        .requestMatchers("/api/examiner-results/**")
                        .hasRole("EXAMINER")

                        .anyRequest()
                        .authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}