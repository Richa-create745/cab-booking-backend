package com.cabBooking.CabBooking_backend.config;

import com.cabBooking.CabBooking_backend.security.JWTAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public JWTAuthenticationFilter jwtAuthenticationFilter() {
        return new JWTAuthenticationFilter();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"Authentication required or token expired.\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"status\":403,\"error\":\"Forbidden\",\"message\":\"You do not have permission to perform this action.\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        // Allow CORS preflight & auth endpoints
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()

                        // Public fare estimate for the landing page
                        .requestMatchers(HttpMethod.GET, "/api/rides/estimate").permitAll()

                        // Rider-only actions
                        .requestMatchers(HttpMethod.POST, "/api/rides/request").hasAnyRole("RIDER", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/payments/process").hasAnyRole("RIDER", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/reviews/create").hasAnyRole("RIDER", "ADMIN")
                        .requestMatchers("/api/users/**").hasAnyRole("RIDER", "ADMIN")

                        // Driver-only actions
                        .requestMatchers(HttpMethod.GET, "/api/rides/available").hasAnyRole("DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/rides/*/accept").hasAnyRole("DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/rides/*/start").hasAnyRole("DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/rides/*/complete").hasAnyRole("DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/drivers/available").authenticated()
                        .requestMatchers("/api/drivers/**").hasAnyRole("DRIVER", "ADMIN")

                        // Shared rider & driver endpoints
                        .requestMatchers(HttpMethod.PUT, "/api/rides/*/cancel").hasAnyRole("RIDER", "DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/rides/*").hasAnyRole("RIDER", "DRIVER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/rides/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/payments/ride/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/reviews/ride/*").authenticated()

                        // Admin-only ride listing
                        .requestMatchers(HttpMethod.GET, "/api/rides/status/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/rides").hasRole("ADMIN")

                        .anyRequest().authenticated()
                );

        http.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of(
                "http://localhost:*",
                "http://127.0.0.1:*",
                "https://*.run.app",
                "https://*.vercel.app"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}