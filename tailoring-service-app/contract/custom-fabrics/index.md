# Get User's Custom Fabrics Endpoint

## GET /api/custom-fabrics

### Request
Requires Authorization header: `Bearer {token}`

### Response
```json
[
  {
    "id": "integer",
    "name": "string",
    "description": "string",
    "tags": ["string"],
    "image_link": "string",
    "custom_fabric_image_id": "integer",
    "isCustom": "boolean",
    "uploaded_at": "string"
  }
]
```