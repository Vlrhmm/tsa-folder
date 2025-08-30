# Backend Implementation Plan for Customization Storage

## Data Analysis from CreateCustomization Component

The CreateCustomization page collects the following data:

**Core Customization Data:**
- `name`: Design name (string)
- `outfitType`: Type of garment (dress, blouse, skirt, trousers)
- `sleeves`: Sleeve style (cap, long, short, bell) - conditional based on outfit type
- `neckline`: Neckline style (v-neck, round, sweetheart, boat) - conditional
- `corset`: Corset style (boned, overbust, underbust) - conditional
- `color`: Selected color (hex value)
- `measurements`: Object with outfit-specific measurements (bust, waist, hips, length, inseam)
- `fabricType`: Selected fabric type with detailed fabric object
- `notes`: Special instructions/notes (text)
- `inspirationImages`: Array of uploaded image files (up to 10)

**Metadata:**
- `status`: Draft, in progress, completed
- `createdDate`: Creation timestamp
- `lastModified`: Last modification timestamp
- `user_id`: Associated with logged-in customer

**File Uploads:**
- Multiple inspiration images (max 10, 5MB each)
- Image validation and storage requirements

## 1. Database Structure

### Customizations Table
```sql
CREATE TABLE customizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    outfit_type ENUM('dress', 'blouse', 'skirt', 'trousers') NOT NULL,
    status ENUM('draft', 'in_progress', 'completed') DEFAULT 'draft',
    
    -- Style options (nullable for conditional fields)
    sleeves VARCHAR(50) NULL,
    neckline VARCHAR(50) NULL,
    corset VARCHAR(50) NULL,
    color VARCHAR(7) NOT NULL, -- hex color
    
    -- JSON fields for complex data
    measurements JSON NOT NULL,
    fabric_data JSON NOT NULL, -- Store fabric object (catalog fabric OR custom fabric with user_fabric_image_id)
    notes TEXT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_status (user_id, status),
    INDEX idx_outfit_type (outfit_type)
);
```

### Customization Images Table
```sql
CREATE TABLE customization_images (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customization_id BIGINT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT NOT NULL, -- in bytes
    mime_type VARCHAR(100) NOT NULL,
    upload_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customization_id) REFERENCES customizations(id) ON DELETE CASCADE,
    INDEX idx_customization (customization_id),
    INDEX idx_upload_order (customization_id, upload_order)
);
```

### Fabrics Table (for catalog data)
```sql
CREATE TABLE fabrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    tags JSON NOT NULL, -- Array of tags
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_active (is_active)
);
```

### Custom Fabric Images Table (for user uploads)
```sql
CREATE TABLE custom_fabric_images (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT NOT NULL, -- in bytes
    mime_type VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
);
```

## 2. Models & Relationships

### Customization Model
- Belongs to User
- Has many CustomizationImages
- JSON casting for measurements and fabric_data
- Accessors/mutators for data formatting

### CustomizationImage Model  
- Belongs to Customization
- File storage utilities
- Image processing methods

### Fabric Model
- Static catalog data
- JSON casting for tags
- Seeding from frontend fabricData.js

## 3. API Endpoints

### Customization Endpoints
- `POST /api/customizations` - Create new customization
- `GET /api/customizations` - List user's customizations with pagination
- `GET /api/customizations/{id}` - Get specific customization with images
- `PUT /api/customizations/{id}` - Update existing customization
- `DELETE /api/customizations/{id}` - Delete customization and associated files

### Supporting Endpoints
- `GET /api/fabrics` - Get fabric catalog (no pricing data)
- `POST /api/customizations/{id}/images` - Upload inspiration images
- `DELETE /api/customizations/{id}/images/{imageId}` - Delete specific image
- `POST /api/custom-fabrics/upload` - Upload custom fabric image
- `DELETE /api/custom-fabrics/{imageId}` - Delete custom fabric image

## 4. File Storage System

### Configuration
- Use Laravel's filesystem with local/cloud storage
- Organize files: `storage/customizations/{user_id}/{customization_id}/` for inspiration images
- Custom fabric images: `storage/custom-fabrics/{user_id}/`
- Generate unique filenames to prevent conflicts

### Image Processing
- Validate file type (image/* only)
- Validate file size (max 5MB per image)
- Validate total count (max 10 images per customization)
- Optional: Generate thumbnails for performance

### Storage Structure
```
storage/app/
├── customizations/
│   └── {user_id}/
│       └── {customization_id}/
│           ├── inspiration_1_abc123.jpg
│           ├── inspiration_2_def456.png
│           └── ...
└── custom-fabrics/
    └── {user_id}/
        ├── fabric_xyz789.jpg
        ├── fabric_abc456.png
        └── ...
```

## 5. Controller Logic

### CustomizationController
- Authentication middleware for all routes
- Proper validation for all input data
- Transaction handling for data consistency
- Error handling and appropriate HTTP responses

### Key Methods
- `store()` - Create customization with image uploads
- `index()` - List with filtering and pagination
- `show()` - Single customization with eager loading
- `update()` - Update with partial data support
- `destroy()` - Soft delete with file cleanup

### CustomFabricController
- Authentication middleware for all routes
- Handle custom fabric image uploads
- Validate fabric image uploads
- Return fabric URLs for frontend display

### Key Methods
- `upload()` - Upload custom fabric image
- `destroy()` - Delete custom fabric image and cleanup files

## 6. Validation Rules

### Customization Validation
- Required fields: name, outfit_type, color, measurements
- Conditional validation for sleeves, neckline, corset based on outfit_type
- JSON structure validation for measurements
- Color format validation (hex)

### Inspiration Image Validation
- File type: image formats only
- File size: max 5MB per image
- Count limit: max 10 images per customization
- Image dimensions: reasonable limits

### Custom Fabric Validation
- File type: image formats only (PNG, JPG, JPEG, WEBP)
- File size: max 5MB per image
- Image dimensions: minimum 200x200px, maximum 2048x2048px
- Required fields: fabric name (1-255 characters)
- Optional fields: description (max 1000 characters)
- Ownership validation: users can only manage their own custom fabrics

## 7. Data Migration & Seeding

### Migration Files
1. Create customizations table migration
2. Create customization_images table migration  
3. Create fabrics table migration (without pricing)
4. Create custom_fabric_images table migration
5. Seed fabrics table with data from frontend (excluding pricing)

### Seeder Classes
- FabricSeeder to populate fabric catalog (name, description, tags, image_url only)
- Optional: Sample customizations for testing

## 8. Frontend Integration Points

### Data Format Compatibility
- Ensure API responses match frontend expectations
- Handle file upload progress and errors
- Maintain existing frontend data structure

### File Upload Handling
- Support multiple file uploads in single request
- Return proper URLs for image display
- Handle upload failures gracefully

### Custom Fabric Data Structure
The fabric_data JSON field in customizations table will store either:

**For catalog fabrics:**
```json
{
  "name": "Silk",
  "description": "A natural protein fiber...",
  "tags": ["Smooth", "Slippery", "Elegant"],
  "image_link": "https://dummyimage.com/...",
  "isCustom": false
}
```

**For custom fabrics:**
```json
{
  "name": "Custom Lace",
  "description": "Beautiful vintage lace fabric",
  "tags": ["Custom", "User Upload"],
  "image_link": "/storage/custom-fabrics/123/fabric_abc456.jpg",
  "custom_fabric_image_id": 456,
  "isCustom": true
}
```

## 9. Updated Implementation Notes

### Key Changes from Original Plan
1. **Removed Pricing**: All pricing data removed from fabric catalog and customization storage
2. **Custom Fabric Support**: Added complete system for user-uploaded fabric images
3. **Enhanced File Storage**: Separate storage paths for inspiration vs custom fabric images
4. **Extended API**: New endpoints for custom fabric management
5. **Improved Validation**: Specific rules for custom fabric uploads and ownership

### Security Considerations
- Validate file types and sizes for custom fabric uploads
- Implement proper user ownership checks for custom fabrics
- Sanitize file names and prevent directory traversal
- Rate limiting on upload endpoints

This updated plan provides a complete backend implementation that supports the new custom fabric upload functionality while removing pricing data as requested.