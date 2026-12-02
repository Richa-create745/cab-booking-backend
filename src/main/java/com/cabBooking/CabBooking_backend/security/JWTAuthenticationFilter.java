package com.cabBooking.CabBooking_backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class JWTAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JWTTokenProvider tokenProvider;

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        try {
            String jwt = getJwtFromRequest(request);

            // 1. Check if token exists and is cryptographically valid
            if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {
                String email = tokenProvider.getUsernameFromJWT(jwt);

                // 2. Load user details from the database
                UserDetails userDetails = customUserDetailsService.loadUserByUsername(email);

                // 3. Create authentication object with their roles (ROLE_RIDER or ROLE_DRIVER)
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 4. Save authentication in the SecurityContext so Spring knows who is logged in!
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } catch (Exception ex) {
            logger.error("Could not set user authentication in security context: " + ex.getMessage(), ex);
        }

        // Pass the request forward to the controller
        filterChain.doFilter(request, response);
    }

    // Safely extracts the token from the "Authorization: Bearer <token>" header
    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken)) {
            // Trim accidental leading/trailing spaces
            bearerToken = bearerToken.trim();

            // Check for "Bearer " prefix (case-insensitive for safety) and verify length
            if (bearerToken.regionMatches(true, 0, "Bearer ", 0, 7) && bearerToken.length() > 7) {
                return bearerToken.substring(7).trim();
            }
        }
        return null;
    }
}