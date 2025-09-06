# Register Endpoint

## POST /api/auth/register

### Request
```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "password_confirmation": "string",
  "user_type": "string"
}
```

### Success Response (201)
```json
{
  "message": "string",
  "user": {
    "id": "integer",
    "name": "string",
    "email": "string",
    "userType": "string",
    "createdAt": "string"
  },
  "token": "string"
}
```

### Error Response (400)
```json
{
  "error": "string",
  "errors": {
    "name": ["string"],
    "email": ["string"],
    "password": ["string"],
    "user_type": ["string"]
  }
}
```