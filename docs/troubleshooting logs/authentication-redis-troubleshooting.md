# Authentication Setup with Redis and JWT

## Redis Setup

### Installation
1. Redis is configured in `docker-compose.yml` and runs in a separate container
2. The Redis client is initialized in `src/lib/redis.ts`
3. To install Redis client in the container:
```bash
docker exec -it team-12-capstone-masher-web-1 npm install ioredis
```

### Redis Functions
- `storeOTP(email: string, otp: string)`: Stores an OTP for a given email with a 5-minute expiration
- `getOTP(email: string)`: Retrieves the OTP for a given email
- `deleteOTP(email: string)`: Deletes the OTP for a given email
- `incrementAttempts(email: string)`: Increments the login attempts for a given email
- `getAttempts(email: string)`: Retrieves the number of login attempts for a given email
- `clearAttempts(email: string)`: Clears the login attempts for a given email

## JWT Setup

### Installation
1. JWT is used for session management after successful login
2. To install JWT in the container:
```bash
docker exec -it team-12-capstone-masher-web-1 npm install jsonwebtoken @types/jsonwebtoken
```

### JWT Configuration
- JWT secret is stored in environment variable `JWT_SECRET`
- Token expiry is set to 24 hours
- Token payload includes:
  - userId
  - email
  - username

### JWT Functions
- `generateToken(payload: TokenPayload)`: Generates a JWT token with user data
- `verifyToken(token: string)`: Verifies and decodes a JWT token

## Authentication Flow

### Registration Flow
1. User enters UBC email
2. System validates email format and checks for existing users
3. OTP is generated and stored in Redis
4. OTP is sent to user's email
5. User verifies OTP
6. User completes registration with additional details

### Login Flow
1. User enters UBC email and password
2. System validates credentials
3. If valid, generates JWT token
4. Returns user data and token
5. Frontend stores token in localStorage

## Common Issues and Solutions

### Redis Issues
1. Connection errors:
   - Check if Redis container is running
   - Verify Redis connection string in environment variables
   - Ensure Redis port is correctly mapped in docker-compose.yml

2. OTP not being stored/retrieved:
   - Check Redis connection
   - Verify OTP key format
   - Check expiration time settings

### JWT Issues
1. Token generation/verification errors:
   - Ensure JWT_SECRET is set in environment variables
   - Check token expiry settings
   - Verify token payload structure

2. Package not found errors:
   - Run the installation command in the container
   - Restart the web container after installation

## Best Practices
1. Always use environment variables for sensitive data
2. Implement rate limiting for login attempts
3. Use secure password hashing
4. Implement token refresh mechanism
5. Clear sensitive data from Redis after use
6. Use HTTPS in production
7. Implement proper error handling and logging

## Troubleshooting Steps
1. Check container logs:
```bash
docker logs team-12-capstone-masher-web-1
```

2. Verify Redis connection:
```bash
docker exec -it team-12-capstone-masher-redis-1 redis-cli ping
```

3. Check environment variables:
```bash
docker exec -it team-12-capstone-masher-web-1 env | grep REDIS
docker exec -it team-12-capstone-masher-web-1 env | grep JWT
```

4. Restart containers if needed:
```bash
docker-compose restart web redis
``` 