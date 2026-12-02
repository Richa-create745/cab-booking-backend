package com.cabBooking.CabBooking_backend.service;

import org.springframework.stereotype.Service;

import javax.naming.CommunicationException;
import javax.naming.Context;
import javax.naming.NameNotFoundException;
import javax.naming.NamingException;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.DirContext;
import javax.naming.directory.InitialDirContext;
import java.util.Hashtable;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@Service
public class EmailValidationService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );

    private static final Map<String, String> COMMON_DOMAIN_TYPOS = Map.ofEntries(
            Map.entry("gamil.com", "gmail.com"),
            Map.entry("gmial.com", "gmail.com"),
            Map.entry("gmal.com", "gmail.com"),
            Map.entry("gnail.com", "gmail.com"),
            Map.entry("gmail.con", "gmail.com"),
            Map.entry("gmail.co", "gmail.com"),
            Map.entry("yaho.com", "yahoo.com"),
            Map.entry("yahoo.con", "yahoo.com"),
            Map.entry("hotmal.com", "hotmail.com"),
            Map.entry("outlok.com", "outlook.com")
    );

    private static final Set<String> BLOCKED_DISPOSABLE_DOMAINS = Set.of(
            "example.com", "test.com", "invalid.com",
            "mailinator.com", "tempmail.com", "10minutemail.com",
            "yopmail.com", "guerrillamail.com", "throwawaymail.com"
    );

    public String validateEmailOrThrow(String rawEmail) {
        if (rawEmail == null || rawEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Email address is required.");
        }

        String email = rawEmail.trim().toLowerCase();
        if (email.length() > 254 || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }

        int atIdx = email.indexOf('@');
        String localPart = email.substring(0, atIdx);
        String domain = email.substring(atIdx + 1);

        if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.contains("..")
                || domain.startsWith(".") || domain.endsWith(".") || domain.contains("..")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }

        if (COMMON_DOMAIN_TYPOS.containsKey(domain)) {
            throw new IllegalArgumentException(
                    "Did you mean @" + COMMON_DOMAIN_TYPOS.get(domain) + "? Please check your email spelling."
            );
        }

        if (BLOCKED_DISPOSABLE_DOMAINS.contains(domain)) {
            throw new IllegalArgumentException("Please use a real personal or work email address.");
        }

        if (!hasValidMailDomain(domain)) {
            throw new IllegalArgumentException(
                    "Email domain '@" + domain + "' does not exist or cannot receive emails."
            );
        }

        return email;
    }

    private boolean hasValidMailDomain(String domain) {
        try {
            Hashtable<String, String> env = new Hashtable<>();
            env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.dns.DnsContextFactory");
            env.put("com.sun.jndi.dns.timeout.initial", "2500");
            env.put("com.sun.jndi.dns.timeout.retries", "1");

            DirContext ictx = new InitialDirContext(env);
            try {
                Attributes mxAttrs = ictx.getAttributes(domain, new String[]{"MX"});
                Attribute mx = mxAttrs.get("MX");
                if (mx != null && mx.size() > 0) {
                    return true;
                }

                Attributes aAttrs = ictx.getAttributes(domain, new String[]{"A"});
                Attribute a = aAttrs.get("A");
                return a != null && a.size() > 0;
            } finally {
                ictx.close();
            }
        } catch (NameNotFoundException e) {
            return false;
        } catch (CommunicationException e) {
            // Do not block valid users if DNS lookup temporarily times out
            return true;
        } catch (NamingException e) {
            return false;
        }
    }
}