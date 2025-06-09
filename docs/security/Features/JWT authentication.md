## ✅ JWT Security Checklist

Ensure the following best practices are implemented to prevent token theft and misuse:

### 🧼 Input Sanitization (Prevent XSS injection)
Unsanitized input can allow attackers to inject malicious scripts (XSS), which can steal JWTs stored in `localStorage` or cookies.
- [ ] All user inputs are properly sanitized.
- [ ] Use libraries like `DOMPurify` to clean HTML.
- [ ] Avoid injecting raw HTML or scripts into the frontend.


### 🍪 Secure Token Storage
Improperly stored tokens (like in `localStorage`) can be stolen via XSS. Cookies should use secure flags to prevent access or misuse by scripts or other sites (CSRF).
- [ ] Store JWTs in **HttpOnly** cookies to prevent access from JavaScript.
- [ ] Add cookie flags:
  - [ ] `HttpOnly`
  - [ ] `Secure`
  - [ ] `SameSite=Strict` or `SameSite=Lax`

### 🔒 Use HTTPS
Without HTTPS, tokens can be intercepted in transit through Man-in-the-Middle (MITM) attacks, especially on public Wi-Fi.
- [ ] HTTPS is enforced in all environments (dev, staging, prod).
- [ ] SSL certificates are valid and auto-renewed (e.g., via Let's Encrypt).

### ⏳ Token Expiry and Refresh
Long-lived tokens increase risk if stolen. Short expiry limits damage, and secure refresh mechanisms ensure continuous access without re-login.
- [ ] Access tokens have short lifespans (e.g., 15–30 mins).
- [ ] Refresh tokens are used securely and stored only in secure cookies.
- [ ] Refresh tokens are rotated on every use.

### 🔁 Token Rotation & Revocation
Stolen or outdated tokens must be invalidated to prevent unauthorized reuse. Token rotation and revocation are critical after sensitive events.
- [ ] JWT is rotated on login, logout, or privilege change.
- [ ] Old tokens are invalidated on password reset or security events.
- [ ] Logout process properly clears stored tokens.

---

> 🛡️ BONUS:
> - [ ] **Rate limiting** is in place on the login endpoint (e.g. `express-rate-limit`).  
>   _Helps defend against brute-force attacks on credentials._
>
> - [ ] **Role-based access control (RBAC)** restricts data by role.  
>   _Prevents users from accessing unauthorized routes or data._
>
> - [ ] **Audit logs** track token usage and anomalies.  
>   _Helps detect and respond to unusual access or abuse patterns._
