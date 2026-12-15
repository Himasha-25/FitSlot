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
      {/* Pages that need a container use it themselves; pages like LoginPage render their own <main> */}
      <div className="main" id="main-content">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
