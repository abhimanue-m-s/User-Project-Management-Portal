# User & Project Management Portal

A complete React-based SaaS-style User & Project Management Portal built with React + Vite, featuring role-based authentication, CRUD operations, and a responsive dashboard.

## 🚀 Features

### Core Features
- **Authentication & Authorization**: Secure login with role-based access control
- **Role-based Access**: Admin, Manager, and User roles with different permissions
- **CRUD Operations**: Full Create, Read, Update, Delete functionality for Users and Projects
- **Responsive Design**: Mobile-friendly layout with Material-UI components
- **Real-time Dashboard**: Overview statistics and recent activity
- **Profile Management**: User profile viewing and editing
- **Error Handling**: 404 and Unauthorized pages with proper error boundaries

### Technical Features
- **Modern React**: Built with React 18+ and functional components
- **State Management**: Context API with useReducer for global state
- **Routing**: React Router v6 with protected routes
- **Form Validation**: React Hook Form with Yup validation
- **UI Library**: Material-UI (MUI) for consistent design
- **API Integration**: Axios with mock JSON server
- **Performance**: Code splitting, lazy loading, and optimization hooks
- **TypeScript Ready**: Structured for easy TypeScript migration

## 🏗️ Project Structure

```
src/
├── api/                    # API configuration and endpoints
│   ├── config.js          # Axios configuration
│   ├── authApi.js         # Authentication API
│   ├── userApi.js         # User management API
│   └── projectApi.js      # Project management API
├── components/            # Reusable UI components
│   ├── common/           # Common components
│   │   ├── DataTable.jsx # Reusable data table
│   │   ├── Modal.jsx     # Modal component
│   │   ├── FormField.jsx # Form field component
│   │   ├── LoadingSpinner.jsx
│   │   └── ErrorBoundary.jsx
│   └── layout/           # Layout components
│       └── Layout.jsx    # Main layout with sidebar
├── context/              # React Context providers
│   ├── AuthContext.jsx   # Authentication context
│   └── AppContext.jsx    # Application state context
├── hooks/                # Custom React hooks
│   ├── useAuth.js        # Authentication hook
│   ├── useApp.js         # Application state hook
│   ├── useLocalStorage.js
│   └── useDebounce.js
├── pages/                # Page components
│   ├── Auth/            # Authentication pages
│   │   └── Login.jsx
│   ├── Dashboard/       # Dashboard pages
│   │   └── Dashboard.jsx
│   ├── Users/           # User management pages
│   │   └── UserManagement.jsx
│   ├── Projects/        # Project management pages
│   │   └── ProjectManagement.jsx
│   ├── Profile/         # Profile pages
│   │   └── Profile.jsx
│   └── Error/           # Error pages
│       ├── NotFound.jsx
│       └── Unauthorized.jsx
├── routes/              # Routing configuration
│   ├── AppRoutes.jsx    # Main routing setup
│   └── ProtectedRoute.jsx # Route protection
├── utils/               # Utility functions
├── App.jsx              # Main app component
└── main.jsx             # App entry point
```

## 🎭 User Roles & Permissions

### Admin
- Full access to all users and projects
- Can create, edit, and delete users
- Can create, edit, and delete projects
- Can assign users to projects
- Access to all dashboard statistics

### Manager
- Can view and manage users in their department
- Can create, edit, and delete projects
- Can assign department users to projects
- Limited dashboard statistics (department-based)

### User
- Can view their own profile and assigned projects
- Can edit their own profile
- Limited dashboard view (personal projects only)

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd user-project-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Start the mock API server** (in a separate terminal)
   ```bash
   npm run api
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3001

### Available Scripts

```bash
# Development
npm run dev          # Start Vite development server
npm run api          # Start JSON server for mock API
npm run start        # Start both frontend and API concurrently

# Production
npm run build        # Build for production
npm run preview      # Preview production build

# API
npm run api          # Start mock JSON server
```

## 🔐 Demo Accounts

The application comes with pre-configured demo accounts:

| Role    | Email              | Password   | Permissions                    |
|---------|-------------------|------------|--------------------------------|
| Admin   | admin@example.com | admin123   | Full access to all features    |
| Manager | manager@example.com| manager123 | Department management access   |
| User    | user@example.com  | user123    | Personal profile and projects  |

## 🎨 UI/UX Features

### Design System
- **Material-UI Theme**: Consistent color scheme and typography
- **Responsive Layout**: Mobile-first design with breakpoints
- **Dark Mode Ready**: Theme structure supports dark mode
- **Accessibility**: ARIA labels and keyboard navigation

### Components
- **Data Tables**: Sortable, searchable, paginated tables
- **Forms**: Validated forms with error handling
- **Modals**: Reusable modal components
- **Loading States**: Skeleton loaders and spinners
- **Error Boundaries**: Graceful error handling

## 🔧 API Integration

### Mock API Endpoints

The application uses JSON Server for mock API endpoints:

#### Users
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

#### Projects
- `GET /projects` - Get all projects
- `GET /projects/:id` - Get project by ID
- `POST /projects` - Create new project
- `PUT /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project

#### Authentication
- Mock authentication using user credentials from the users endpoint

### Real API Integration

To integrate with a real API:

1. Update `src/api/config.js` with your API base URL
2. Modify API functions in `src/api/` to match your backend endpoints
3. Update authentication logic in `src/api/authApi.js`

## 🚀 Performance Optimizations

### Code Splitting
- Lazy loading of page components
- Dynamic imports for better bundle splitting
- Suspense boundaries for loading states

### React Optimizations
- `React.memo` for component memoization
- `useMemo` and `useCallback` for expensive operations
- Custom hooks for reusable logic

### Bundle Optimization
- Vite for fast development and optimized builds
- Tree shaking for smaller bundle sizes
- Optimized asset loading

## 🧪 Form Validation

### Validation Rules
- **Email**: Valid email format required
- **Password**: Minimum 6 characters
- **Required Fields**: Name, email, role, department
- **Project Fields**: Name, description, dates, assigned users

### Validation Library
- **React Hook Form**: For form state management
- **Yup**: For schema validation
- **Real-time Validation**: Immediate feedback on form errors

## 🔒 Security Features

### Authentication
- JWT-style token storage in localStorage
- Automatic token refresh handling
- Protected route authentication

### Authorization
- Role-based route protection
- Component-level permission checks
- API endpoint access control

### Data Protection
- Input sanitization and validation
- XSS protection through React's built-in escaping
- CSRF protection ready for backend integration

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 600px
- **Tablet**: 600px - 960px
- **Desktop**: > 960px

### Mobile Features
- Collapsible sidebar navigation
- Touch-friendly interface
- Optimized form layouts
- Responsive data tables

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deployment Options
- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Connect your GitHub repository
- **AWS S3**: Upload the `dist` folder
- **Docker**: Use the provided Dockerfile

### Environment Variables
Create a `.env` file for production:
```env
VITE_API_BASE_URL=https://your-api-url.com
VITE_APP_NAME=User & Project Management Portal
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the demo accounts for testing

## 🎯 Future Enhancements

- [ ] Dark mode toggle
- [ ] Real-time notifications
- [ ] File upload functionality
- [ ] Advanced search and filtering
- [ ] Export/import data features
- [ ] Audit logs and activity tracking
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

---

**Built with ❤️ using React + Vite + Material-UI**

