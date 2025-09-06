# Get Single Fabric Endpoint

## GET /api/fabrics/{fabric}

### Response
```json
{
  "id": "integer",
  "name": "string",
  "description": "string",
  "image_url": "string",
  "tags": ["string"],
  "is_active": "boolean",
  "created_at": "string",
  "updated_at": "string"
}
```

### Error Response (404)
```json
{
  "message": "string"
}
```