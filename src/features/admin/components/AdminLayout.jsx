
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'
import AdminHeader from './AdminHeader'

function AdminLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function openMobileMenu() {
    setMobileMenuOpen(true)
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">

      <AdminSidebar
        isMobileOpen={mobileMenuOpen}
        onClose={closeMobileMenu}
      />

      <div className="min-w-0 lg:pl-64">
        <AdminHeader onMenuClick={openMobileMenu} />

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

    </div>
  )
}

export default AdminLayout
