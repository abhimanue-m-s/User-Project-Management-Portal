# Quick Demo Guide

## 🚀 Getting Started

1. **Install dependencies and start the application:**
   ```bash
   npm install
   npm run start
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - API: http://localhost:3001

## 🔐 Demo Accounts

Use these accounts to test different user roles:

### Admin Account
- **Email:** admin@example.com
- **Password:** admin123
- **Access:** Full CRUD operations on users and projects

### Manager Account
- **Email:** manager@example.com
- **Password:** manager123
- **Access:** Manage users in Engineering department and all projects

### User Account
- **Email:** user@example.com
- **Password:** user123
- **Access:** View own profile and assigned projects only

## 🎯 Testing Features

### 1. Authentication
- Login with different accounts
- Test role-based access control
- Try accessing unauthorized pages

### 2. User Management (Admin/Manager)
- Create new users
- Edit existing users
- Delete users
- Filter and search users

### 3. Project Management (Admin/Manager)
- Create new projects
- Assign users to projects
- Update project status and priority
- Delete projects

### 4. Dashboard
- View statistics based on your role
- Check recent projects
- Use quick action buttons

### 5. Profile Management
- Edit personal information
- Change password
- View account details

## 📱 Responsive Testing

- Test on different screen sizes
- Try mobile navigation
- Check form layouts on mobile

## 🔍 Key Features to Test

- **Role-based Access:** Try accessing admin features with user account
- **Form Validation:** Submit forms with invalid data
- **Error Handling:** Navigate to non-existent pages
- **Data Persistence:** Refresh page after making changes
- **Search & Filter:** Use table search and sorting features
- **Modal Operations:** Create/edit/delete operations
- **Responsive Design:** Resize browser window

## 🐛 Troubleshooting

If you encounter issues:

1. **Port conflicts:** Make sure ports 3000 and 3001 are available
2. **API not responding:** Check if JSON server is running
3. **Login issues:** Use the exact demo credentials provided
4. **Build errors:** Clear node_modules and reinstall dependencies

## 📊 Sample Data

The application comes with:
- 4 sample users with different roles
- 3 sample projects with various statuses
- Pre-configured user-project assignments

Enjoy exploring the User & Project Management Portal! 🎉

