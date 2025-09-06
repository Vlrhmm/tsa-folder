# Login Endpoint

## POST /api/auth/login

### Request
```json
{
  "email": "string",
  "password": "string"
}
```

### Success Response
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

### Error Responses

#### Validation Error (400)
```json
{
  "error": "string",
  "errors": {
    "email": ["string"],
    "password": ["string"]
  }
}
```

#### Authentication Failed (401)
```json
{
  "error": "string"
}
```