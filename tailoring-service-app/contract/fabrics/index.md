# Get All Fabrics Endpoint

## GET /api/fabrics

### Request Parameters (Optional)
- `search` (string): Search in fabric name, description, or tags
- `tags` (string or array): Filter by specific tags

### Response
```json
[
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
]
```