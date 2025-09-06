# Get User's Customizations Endpoint

## GET /api/customizations

### Request
Requires Authorization header: `Bearer {token}`

### Request Parameters (Optional)
- `status` (string): Filter by customization status
- `outfit_type` (string): Filter by outfit type

### Response
```json
{
  "current_page": "integer",
  "data": [
    {
      "id": "integer",
      "user_id": "integer", 
      "name": "string",
      "outfit_type": "string",
      "status": "string",
      "sleeves": "string",
      "neckline": "string", 
      "corset": "string",
      "color": "string",
      "measurements": "array",
      "fabric_data": "array",
      "notes": "string",
      "created_at": "string",
      "updated_at": "string",
      "images": [
        {
          "id": "integer",
          "customization_id": "integer",
          "original_name": "string",
          "stored_name": "string",
          "file_path": "string",
          "file_size": "integer",
          "mime_type": "string",
          "upload_order": "integer",
          "url": "string"
        }
      ]
    }
  ],
  "first_page_url": "string",
  "from": "integer",
  "last_page": "integer",
  "last_page_url": "string",
  "links": "array",
  "next_page_url": "string",
  "path": "string",
  "per_page": "integer",
  "prev_page_url": "string",
  "to": "integer",
  "total": "integer"
}
```