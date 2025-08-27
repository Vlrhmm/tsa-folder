# Future Refactoring Tasks

This document contains optional tasks that can be completed in future iterations to fully complete the component refactoring.

## 🚧 **Optional Phase 2 - Remaining Partials** (Estimated: 3-4 hours)

### Complex Component Extractions
- [ ] **Extract MeasurementForm from CreateCustomization component**
  - Extract the measurements input section (lines 359-378 in CreateCustomization.jsx)
  - Create reusable form for different outfit types
  - Add validation and measurement conversion utilities

- [ ] **Extract FabricSelectionModal from CreateCustomization component**
  - Extract the large fabric selection modal (lines 421-454 in CreateCustomization.jsx)
  - Create standalone modal component with fabric grid
  - Add fabric filtering and search functionality

### Form Component Extractions
- [ ] **Create LoginForm component from auth/Login**
  - Extract form logic from Login.jsx
  - Create reusable form with validation
  - Separate UI from authentication logic

- [ ] **Create RegisterForm component from auth/Register**
  - Extract form logic from Register.jsx
  - Create reusable registration form
  - Add form validation and user type selection

## 🚧 **Optional Phase 3 - Remaining Pages** (Estimated: 2-3 hours)

### Auth Page Wrappers
- [ ] **Convert Register to RegisterPage wrapper**
  - Create `src/pages/auth/RegisterPage.jsx`
  - Update App.jsx routing to use RegisterPage

- [ ] **Convert ForgotPassword to ForgotPasswordPage wrapper**
  - Create `src/pages/auth/ForgotPasswordPage.jsx`
  - Update App.jsx routing to use ForgotPasswordPage

### Customer Page Conversions
- [ ] **Convert CreateCustomization to CustomizationDesignPage**
  - Create `src/pages/customer/CustomizationDesignPage.jsx`
  - Move customization design logic to customer pages
  - Update App.jsx to use new page component

- [ ] **Convert CustomerOrders to OrdersPage**
  - Create `src/pages/customer/OrdersPage.jsx`
  - Extract order management logic
  - Create OrderCard partial component

### Tailor-Specific Features
- [ ] **Create CustomerDesignViewPage for tailors with readOnly prop**
  - Create `src/pages/tailor/CustomerDesignViewPage.jsx`
  - Reuse CustomizationDesignPage components in read-only mode
  - Add `readOnly` prop to customization partials
  - Allow tailors to view customer designs without editing

## 🛠 **Optional Enhancement Tasks** (Estimated: 2-3 hours)

### Additional UI Components
- [ ] **Create Modal base component**
  - Extract common modal patterns
  - Create reusable modal wrapper with backdrop and close functionality

- [ ] **Create Card base component**
  - Extract common card patterns
  - Create flexible card component for various content types

- [ ] **Create Filter component**
  - Extract filter functionality from pages
  - Create reusable filter controls for lists

### Advanced Partials
- [ ] **Extract OutfitTypeSelector partial**
  - Extract outfit type selection grid from CreateCustomization
  - Make reusable for different contexts

- [ ] **Extract ColorPicker partial**
  - Extract color selection logic
  - Create advanced color picker with swatches and custom colors

- [ ] **Extract NotificationCard partial**
  - Extract notification display from TailorDashboard
  - Create reusable notification component

## 🔧 **Code Quality Improvements** (Estimated: 1-2 hours)

### Prop Interfaces & TypeScript Preparation
- [ ] **Create prop interfaces for components**
  - Define consistent prop interfaces
  - Prepare for potential TypeScript migration

### Custom Hooks
- [ ] **Create shared hooks folder**
  - Extract business logic into custom hooks
  - Create hooks for form validation, data fetching, etc.

### Testing Setup
- [ ] **Add component tests**
  - Test isolated UI components
  - Test page component integration
  - Test partial component behavior

## 🎯 **Implementation Priority**

**High Priority** (Next Sprint):
1. Extract FabricSelectionModal (most complex and reusable)
2. Create remaining auth page wrappers
3. Convert CreateCustomization to CustomizationDesignPage

**Medium Priority** (Future Sprints):
1. Extract form components (LoginForm, RegisterForm)
2. Create CustomerDesignViewPage for tailors
3. Add Modal and Card base components

**Low Priority** (When Time Permits):
1. Extract MeasurementForm and other complex partials
2. Add custom hooks and advanced features
3. Implement testing and TypeScript preparation

---

**Note**: These tasks are optional and can be implemented incrementally. The current refactoring provides a solid foundation, and these enhancements will further improve code maintainability and reusability.