# StockMaster Multi-Tenancy & RBAC Documentation

## Overview
StockMaster has been upgraded to a multi-tenant SaaS platform. This means a single installation can host multiple companies, and each company has its own isolated data (products, warehouses, operations, etc.). Users can belong to multiple companies with different roles.

## 🏢 Company Structure

### Creating a Company
- New users are redirected to the **Onboarding** page to create their first company.
- Existing users can create additional companies via the **Sidebar > Company Selector > Create New Company**.

### Switching Companies
- Use the **Company Selector** in the sidebar to switch between companies you own or are a member of.
- The active company is persisted in your browser, so you stay in the same company when you refresh.

## 🔐 Role-Based Access Control (RBAC)

We use a granular permission system. Each member of a company has a specific role that determines what they can do.

### Roles & Permissions

| Feature | Owner | Admin | Manager | Viewer |
|---------|-------|-------|---------|--------|
| **Company Settings** | ✅ Full | ❌ | ❌ | ❌ |
| **Manage Members** | ✅ Full | ✅ Full | ❌ | ❌ |
| **Products** | ✅ Full | ✅ Full | ✅ Full | 👁️ Read Only |
| **Warehouses** | ✅ Full | ✅ Full | ✅ Full | 👁️ Read Only |
| **Operations** | ✅ Full | ✅ Full | ✅ Full | 👁️ Read Only |
| **Dashboard** | ✅ Full | ✅ Full | ✅ Full | 👁️ Read Only |

- **Owner**: Has full control over the company, including deleting it. Cannot be removed.
- **Admin**: Can manage team members and all inventory data.
- **Manager**: Can manage inventory data (create/edit/delete products, operations, etc.) but cannot manage the team.
- **Viewer**: Can only view data. Useful for auditors or junior staff.

## 👥 Team Management

### Inviting Members
1. Go to **Settings > Team**.
2. Click **Invite Member**.
3. Enter their email and select a role (Admin, Manager, Viewer).
4. A unique invitation link is generated. Share this link with the user.

### Accepting Invitations
1. The user clicks the invitation link.
2. If not signed in, they are prompted to sign in or register.
3. They see the invitation details and can **Accept** or **Reject**.
4. Upon accepting, they are added to the company and redirected to the dashboard.

## 🛠️ Technical Details

### Data Isolation
- All data models (`Product`, `Warehouse`, `Operation`, etc.) have a `companyId` field.
- API routes automatically filter data based on the `x-company-id` header.
- The frontend `CompanyContext` automatically handles the `activeCompanyId` and passes it to API calls.

### Authentication & Proxy
- We use **NextAuth.js** for authentication.
- A `proxy.js` (Next.js Middleware) protects all routes, ensuring only authenticated users can access the app.
- Unauthenticated users are redirected to the home page.

### API Security
- All API routes verify:
  1. User is authenticated.
  2. User belongs to the company specified in the header.
  3. User has the required permission for the specific action (read/write/delete).

## 🚀 Getting Started for Developers

1. **Environment Setup**: Ensure `MONGODB_URI` and `NEXTAUTH_SECRET` are set in `.env.local`.
2. **Database Indexes**: Run `node scripts/fix-product-indexes.js` to ensure unique constraints are scoped to companies.
3. **Running**: `npm run dev` to start the development server.
