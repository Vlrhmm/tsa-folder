# Get User Profile Endpoint

## GET /api/auth/me

### Request
Requires Authorization header: `Bearer {token}`

### Response
```json
{
  "user": {
    "id": "integer",
    "name": "string",
    "email": "string",
    "userType": "string",
    "createdAt": "string"
  }
}
```