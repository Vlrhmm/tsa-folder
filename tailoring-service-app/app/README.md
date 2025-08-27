# TailorConnect - Tailoring Service Management Platform

A modern, responsive web application that connects customers with tailors and provides comprehensive management tools for tailoring businesses. Built with a scalable **Pages & Partials** architecture for maintainability and reusability.

## Features

### For Customers
- **Browse Tailors** - Search and discover local tailors with ratings and reviews
- **Custom Design Tool** - Create and edit outfit customizations with fabric selection
- **My Customizations** - Manage design drafts, in-progress, and completed items
- **Order Management** - Track your tailoring orders and progress
- **Profile Management** - Manage personal information and preferences

### For Tailors  
- **Business Dashboard** - Revenue tracking, expense management, and profit analysis
- **Customer Management** - Organize and manage client information
- **Order Management** - Track active orders, due dates, and priorities
- **Design Viewer** - View customer designs in read-only mode
- **Notifications** - Stay updated on important business activities
- **Supplier Management** - Manage fabric suppliers and materials

### Custom Design System
- **Outfit Types** - Support for dresses, blouses, skirts, and trousers
- **Fabric Selection** - Interactive fabric picker with 10+ fabric types and pricing
- **Measurements** - Dynamic measurement forms based on outfit type
- **Color Customization** - Color picker with preset and custom colors
- **Style Options** - Sleeve styles, necklines, and corset configurations
- **Design Management** - Save drafts, track progress, and manage multiple designs

### Authentication System
- **Secure Login/Registration** - User type based access control
- **Password Recovery** - Secure password reset functionality
- **Role-based Routing** - Tailors and customers see different interfaces
- **Session Management** - Persistent login sessions

## Tech Stack

- **Frontend**: React 19, Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM v7
- **Icons**: Lucide React
- **State Management**: React Context API
- **Authentication**: Mock authentication system with localStorage

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to [http://localhost:5173](http://localhost:5173)

## Test Accounts

Use these credentials to explore different user experiences:

### Tailor Account
- **Email**: `john@tailor.com`
- **Password**: `password123`
- **Access**: Business dashboard, customer management, order tracking

### Customer Account
- **Email**: `alice@customer.com` 
- **Password**: `password123`
- **Access**: Browse tailors, place orders, track services

### Additional Customer Account
- **Email**: `bob@example.com`
- **Password**: `password123`

## User Experience Flow

### Customer Journey
1. **Login/Register** - Access customer portal
2. **Browse Tailors** - Search tailors with ratings, specialties, and location
3. **Contact Tailors** - Direct communication through contact modal
4. **Create Designs** - Use the custom design tool to create outfit customizations:
   - Select outfit type (dress, blouse, skirt, trousers)
   - Choose fabric from interactive catalog with pricing
   - Customize colors, sleeves, necklines, and corset styles  
   - Input measurements specific to outfit type
   - Save as draft or complete design
5. **Manage Designs** - Track design status (draft, in-progress, completed)
6. **Place Orders** - Convert designs to orders with tailors

### Tailor Journey  
1. **Login** - Access business dashboard
2. **View Analytics** - Monitor revenue, expenses, profit, and active orders
3. **Manage Orders** - Track customer orders with due dates and priorities
4. **View Designs** - Access customer designs in read-only mode
5. **Customer Management** - Organize client information and history
6. **Notifications** - Stay updated on urgent orders and business activities

## Project Architecture

Built with a modern **Pages & Partials** architecture for scalability and maintainability.

### Directory Structure
```
src/
├── pages/                    # Full page components (route destinations)
│   ├── auth/                # Authentication pages
│   │   ├── LoginPage.jsx    # Login page wrapper
│   │   └── ...              # Register, ForgotPassword (planned)
│   ├── customer/            # Customer-specific pages  
│   │   ├── BrowseTailorsPage.jsx      # Browse tailors with search
│   │   ├── CustomizationsPage.jsx     # My customizations management
│   │   └── CustomizationDesignPage.jsx # Design creation/editing (planned)
│   └── tailor/              # Tailor-specific pages
│       ├── DashboardPage.jsx          # Business dashboard
│       └── CustomerDesignViewPage.jsx # View customer designs (planned)
│
├── partials/                # Reusable partial components
│   ├── ui/                  # Basic UI building blocks
│   │   ├── Button.jsx       # Reusable button (primary, secondary, danger)
│   │   ├── Input.jsx        # Form input with validation
│   │   ├── Select.jsx       # Dropdown selector
│   │   ├── SearchBar.jsx    # Search input with icon
│   │   ├── StatusBadge.jsx  # Status indicators
│   │   └── LoadingSpinner.jsx # Loading states
│   ├── cards/               # Display components
│   │   ├── TailorCard.jsx   # Individual tailor display
│   │   ├── CustomizationCard.jsx # Customization item display
│   │   └── StatCard.jsx     # Dashboard statistics card  
│   ├── layout/              # Layout components
│   │   ├── Header.jsx       # App navigation header
│   │   ├── Sidebar.jsx      # Navigation sidebar
│   │   └── Layout.jsx       # Main layout wrapper
│   ├── forms/               # Form components (planned)
│   │   ├── LoginForm.jsx    # Login form logic
│   │   ├── MeasurementForm.jsx # Measurements input
│   │   └── ...
│   └── modals/              # Modal components
│       ├── ContactTailorModal.jsx # Contact tailor modal
│       └── FabricSelectionModal.jsx # Fabric picker (planned)
│
├── components/              # Legacy components & utilities
│   ├── auth/               # Authentication forms (legacy)
│   ├── ProtectedRoute.jsx  # Route protection HOC
│   └── PublicRoute.jsx     # Public route HOC
│
├── context/                # React Context providers  
│   └── AuthContext.jsx     # Authentication state management
│
├── data/                   # Mock data and services
│   ├── sampleData.js       # Application sample data
│   ├── fabricData.js       # Fabric catalog with pricing
│   └── mockAuth.js         # Authentication service
│
└── App.jsx                 # Main application component
```

### Architecture Benefits
- **Better Separation**: Pages handle routing/data, partials handle UI logic
- **Reusability**: UI components shared across multiple pages  
- **Maintainability**: Smaller, focused components easier to maintain
- **Scalability**: Clear structure for adding new features
- **Testing**: Isolated components easier to unit test

## Design Features

- **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- **Modern UI/UX** - Clean, professional interface with intuitive navigation
- **Role-based Interface** - Different experiences for tailors vs customers
- **Form Validation** - Comprehensive client-side validation
- **Loading States** - Smooth user experience with loading indicators
- **Modal Interactions** - Elegant overlay dialogs with blur effects

## Security Features

- **Input Validation** - All forms include validation and sanitization
- **Route Protection** - Users can only access appropriate sections
- **Session Management** - Secure token-based authentication
- **Password Security** - Minimum requirements and confirmation
- **XSS Prevention** - React's built-in XSS protection

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build optimized production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint for code quality

### Development Notes

- **Build System**: Vite for fast development and building
- **Styling**: Tailwind CSS v4 with modern import syntax (`@import "tailwindcss"`)
- **Architecture**: Pages & Partials pattern for component organization
- **Authentication**: Mock authentication system (no backend required)
- **State Management**: React Context API for authentication and global state
- **Component Strategy**: Reusable UI components with consistent props interface

### Code Organization Principles

- **Pages**: Handle routing, data fetching, and page-level state
- **Partials**: Focused, reusable components with single responsibilities  
- **UI Components**: Generic, configurable building blocks
- **Layout Components**: Handle application structure and navigation
- **Data Layer**: Centralized mock data and services

## Deployment

The application is ready for deployment to any static hosting service:

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting provider
   - Vercel, Netlify, GitHub Pages, etc.
   - Configure routing for single-page application

## Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Follow the existing architecture patterns:
   - Use **Pages** for route destinations
   - Create **Partials** for reusable components
   - Follow **UI component** patterns for consistency
4. Test your changes with `npm run build` and `npm run lint`
5. Commit your changes (`git commit -m 'Add some amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)  
7. Open a Pull Request

### Future Enhancements
See `FUTURE_TASKS.md` for planned improvements:
- Additional form components and modals
- Enhanced fabric selection and measurement tools
- Tailor design viewing capabilities
- Advanced UI components and testing setup

## License

This project is licensed under the MIT License.

## Support

For support, create an issue in the repository.

---

**Built with d for the tailoring community**