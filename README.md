# ✈️ AeroGlide — Flight Management System

A full-stack **Flight Management & Ticket Booking System** built with **React (Vite)**, **Spring Boot**, **MySQL**, **JWT Authentication**, **Razorpay Payment Gateway**, and **Brevo SMTP** for real-time booking confirmation emails.

---

## 🚀 Features

### Passenger Features
- **Authentication:** Secure JWT-based Register & Login (auto-login after registration).
- **Flight Search:** Search flights by source, destination, and date, or click **Popular Destinations** cards.
- **Ticket Booking & Razorpay Payment:** End-to-end Razorpay Checkout integration with backend HMAC-SHA256 signature verification.
- **Real-Time Email Confirmation:** Automatic booking confirmation email sent via SMTP (`EmailService`).
- **My Bookings:** View confirmed/cancelled bookings, download boarding passes, or cancel tickets.

### Admin Features
- **Manage Flights:** Add, edit, and delete flight schedules.
- **All Bookings Dashboard:** Real-time KPIs (Total Tickets, Confirmed, Cancelled, Total Revenue) with search and status filter pills (`ALL`, `CONFIRMED`, `PENDING`, `CANCELLED`).

---

## 🛠️ Tech Stack
- **Frontend:** React 19, Vite, React Router DOM, Axios, Lucide Icons
- **Backend:** Java 17, Spring Boot 3.2.5, Spring Security, JWT, Spring Data JPA, Spring Mail
- **Database:** MySQL (`flight_db`)
- **Payments:** Razorpay Java SDK & Checkout JS

---

## ⚙️ Setup & Run

### 1. Backend (Spring Boot)
Update `src/main/resources/application.properties` with your MySQL, Razorpay, and SMTP credentials, then run:
```bash
./mvnw spring-boot:run
```
Runs on `http://localhost:5000`.

### 2. Frontend (React + Vite)
Create `.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```
Install dependencies & start:
```bash
npm install
npm run dev
```
Runs on `http://localhost:5173`.
