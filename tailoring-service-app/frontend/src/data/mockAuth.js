// Mock user database
export const mockUsers = [
  {
    id: 1,
    name: "John Taylor",
    email: "john@tailor.com",
    password: "password123",
    userType: "tailor",
    createdAt: "2025-01-01T00:00:00Z"
  },
  {
    id: 2,
    name: "Alice Customer",
    email: "alice@customer.com", 
    password: "password123",
    userType: "customer",
    createdAt: "2025-01-01T00:00:00Z"
  },
  {
    id: 3,
    name: "Bob Smith",
    email: "bob@example.com",
    password: "password123",
    userType: "customer",
    createdAt: "2025-01-01T00:00:00Z"
  }
];

// Mock authentication functions
export const mockAuthService = {
  // Simulate login API call
  login: async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = mockUsers.find(u => u.email === email);
        
        if (!user) {
          reject(new Error('User not found'));
          return;
        }
        
        if (user.password !== password) {
          reject(new Error('Invalid password'));
          return;
        }
        
        // Return user without password
        const { password: _, ...userWithoutPassword } = user;
        resolve(userWithoutPassword);
      }, 1000); // Simulate network delay
    });
  },

  // Simulate register API call
  register: async (userData) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const existingUser = mockUsers.find(u => u.email === userData.email);
        
        if (existingUser) {
          reject(new Error('User with this email already exists'));
          return;
        }
        
        const newUser = {
          id: mockUsers.length + 1,
          name: userData.name,
          email: userData.email,
          password: userData.password,
          userType: userData.userType,
          createdAt: new Date().toISOString()
        };
        
        mockUsers.push(newUser);
        
        // Return user without password
        const { password: _, ...userWithoutPassword } = newUser;
        resolve(userWithoutPassword);
      }, 1000);
    });
  },

  // Simulate logout
  logout: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 500);
    });
  },

  // Get current user (from localStorage)
  getCurrentUser: () => {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  },

  // Set current user (to localStorage)
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  }
};