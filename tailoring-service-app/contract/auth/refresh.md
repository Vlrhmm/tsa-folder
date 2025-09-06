# Refresh Token Endpoint

## POST /api/auth/refresh

### Request
Requires Authorization header: `Bearer {token}`

### Response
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
  "token": "string",
  "token_type": "string",
  "expires_in": "integer"
}
```