# Upload Custom Fabric Endpoint

## POST /api/custom-fabrics/upload

### Request
Requires Authorization header: `Bearer {token}`

Form data:
```json
{
  "fabric_image": "file",
  "name": "string",
  "description": "string"
}
```

### Success Response (201)
```json
{
  "id": "integer",
  "name": "string",
  "description": "string",
  "tags": ["string"],
  "image_link": "string",
  "custom_fabric_image_id": "integer",
  "isCustom": "boolean"
}
```

### Error Response (422)
```json
{
  "message": "string",
  "errors": {
    "fabric_image": ["string"],
    "name": ["string"],
    "description": ["string"]
  }
}
```

### Error Response (500)
```json
{
  "message": "string"
}
```