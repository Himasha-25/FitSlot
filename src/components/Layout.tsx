import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import RefreshBanner from './RefreshBanner'
import './Layout.css'

export default function Layout() {
  return (
    <div className="layout">
      <RefreshBanner />
      <Header />
      <main className="main" id="main-content">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
