# Book Easy — Cab Booking REST API (Backend)

A production-deployed **Spring Boot 3.3.5** & **Java 25** backend powering the **Book Easy** cab booking platform. Features stateless **JWT authentication**, role-based access control (**Rider** & **Driver**), server-side distance & fare estimation, 4-digit trip boarding OTPs, **DNS MX email validation**, and **real-time Gmail OTP password recovery**.

> **Live Frontend:** [Visit Book Easy Live](https://cab-booking-frontend-two.vercel.app/)  
> **Live API Base URL:** [Visit Live API ](https://cab-booking-backend-wtlz.onrender.com)  
> **Frontend Repository:** [cab-booking-frontend](https://github.com/Richa-create745/cab-booking-frontend)

---

## Key Features

- **JWT Authentication & Security:** Stateless Spring Security with BCrypt password hashing and role-based ownership checks (`ROLE_RIDER`, `ROLE_DRIVER`, `ROLE_ADMIN`).
- **Email Validation (Syntax + DNS MX Lookup):** Validates email format, catches common domain typos, blocks disposable domains, and performs live DNS `MX` / `A` record lookups via Java JNDI before registration or OTP dispatch.
- **Real-Time Gmail OTP Password Reset:** Generates cryptographically random 6-digit OTPs (`SecureRandom`) with 5-minute expiry, 30-second resend cooldown, max 5 failed attempts, and single-use `resetToken` issuance delivered over HTTPS via Google Apps Script (`MailApp`).
- **Ride Lifecycle & Boarding OTP:** End-to-end trip state machine (`REQUESTED → ACCEPTED → ONGOING → COMPLETED / CANCELLED`) with server-generated 4-digit start OTP verification and automatic driver availability management.
- **Server-Side Fare Engine:** Computes trip distance, ETA, and fares dynamically for `BIKE`, `AUTO`, and `CAB`.
- **Safe Account Deletion:** Transactional rider & driver deletion that frees assigned drivers, cascades rider payment/review records cleanly, and unlinks past rides when removing a driver profile.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Language & Framework** | Java 25, Spring Boot 3.3.5, Spring Web, Spring Security, Spring Data JPA |
| **Database** | TiDB Cloud Starter (MySQL-compatible, TLS) |
| **Authentication** | JWT (`jjwt` 0.11.5), BCrypt |
| **Email & Validation** | Java `HttpClient` + Google Apps Script Webhook, JNDI DNS (`javax.naming`) |
| **Container & Hosting** | Multi-stage Docker (`eclipse-temurin:25-jdk`), Render |

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a Rider or Driver (validates email & MX domain) |
| `POST` | `/api/auth/login` | Authenticate user/driver and return JWT |
| `POST` | `/api/auth/forgot-password/send-otp` | Send 6-digit password reset OTP to registered email |
| `POST` | `/api/auth/forgot-password/verify-otp` | Verify 6-digit OTP and return single-use `resetToken` |
| `POST` | `/api/auth/reset-password` | Update password using verified `resetToken` |

### Riders (`/api/users`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/users/{userId}` | Get rider profile |
| `PUT` | `/api/users/{userId}` | Update rider name, phone, or password |
| `GET` | `/api/users/{userId}/rides` | Get rider booking history |
| `GET` | `/api/users/{userId}/rides/active` | Get currently active ride (`204` if none) |
| `DELETE` | `/api/users/{userId}` | Permanently delete rider account & linked records |

### Drivers (`/api/drivers`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/drivers/{driverId}` | Get driver profile |
| `PUT` | `/api/drivers/{driverId}` | Update driver details & vehicle info |
| `PUT` | `/api/drivers/{driverId}/toggle-availability` | Toggle driver Online / Offline status |
| `GET` | `/api/drivers/available` | List available drivers |
| `GET` | `/api/drivers/{driverId}/rides` | Get rides assigned to driver |
| `DELETE` | `/api/drivers/{driverId}` | Permanently delete driver account safely |

### Rides, Payments & Reviews
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/rides/estimate` | Calculate distance, ETA, and fares (`BIKE`, `AUTO`, `CAB`) |
| `POST` | `/api/rides/request` | Request a new ride |
| `GET` | `/api/rides/available` | List open `REQUESTED` rides |
| `PUT` | `/api/rides/{rideId}/accept` | Driver accepts ride & generates 4-digit start OTP |
| `PUT` | `/api/rides/{rideId}/start` | Verify 4-digit OTP and start ride |
| `PUT` | `/api/rides/{rideId}/complete` | Complete ride and restore driver availability |
| `PUT` | `/api/rides/{rideId}/cancel` | Cancel a `REQUESTED` or `ACCEPTED` ride |
| `POST` | `/api/payments/process` | Record trip payment (`UPI`, `CARD`, `CASH`) |
| `POST` | `/api/reviews/create` | Submit 1–5 star rating and feedback |

---

## Environment Variables

Configure these variables in your local Run Configuration or cloud host (Render):

| Variable | Description |
| :--- | :--- |
| `DB_URL` | MySQL / TiDB Cloud JDBC connection URL |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key used for signing JWT tokens |
| `GMAIL_WEBHOOK_URL` | Deployed Google Apps Script Web App `/exec` URL |
| `GMAIL_WEBHOOK_SECRET` | Shared secret verified by Apps Script before emailing OTPs |

---

## Local Development & Docker

### 1. Clone the repository
```bash
git clone https://github.com/Richa-create745/cab-booking-backend.git
cd cab-booking-backend
```

### 2. Run locally with Maven Wrapper
Set the environment variables above in IntelliJ Run Configuration (or your shell), then run:
```bash
./mvnw spring-boot:run
```

### 3. Build & run with Docker
```bash
docker build -t book-easy-backend .
docker run -p 8080:8080 \
  -e DB_URL="..." \
  -e DB_USERNAME="..." \
  -e DB_PASSWORD="..." \
  -e JWT_SECRET="..." \
  -e GMAIL_WEBHOOK_URL="..." \
  -e GMAIL_WEBHOOK_SECRET="..." \
  book-easy-backend
```
