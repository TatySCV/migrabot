import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'

function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <div className="lg:pl-64">
        <AdminHeader />

        <main className="p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
