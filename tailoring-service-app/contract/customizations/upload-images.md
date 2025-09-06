# Upload Customization Images Endpoint

## POST /api/customizations/{customization}/images

### Request
Requires Authorization header: `Bearer {token}`

Form data:
```json
{
  "images": "array of files"
}
```

### Success Response
```json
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
```

### Error Response (422)
```json
{
  "message": "string",
  "errors": {
    "images": ["string"],
    "images.0": ["string"]
  }
}
```

### Error Response (500)
```json
{
  "message": "string"
}
```