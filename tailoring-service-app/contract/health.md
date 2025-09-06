# Health Check Endpoint

## GET /api/health

### Request
No request body required.

### Response
```json
{
  "status": "string",
  "timestamp": "string", 
  "version": "string"
}
```

### Example Response
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000000Z",
  "version": "1.0.0"
}
```