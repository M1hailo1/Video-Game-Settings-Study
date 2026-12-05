import { Outlet, ScrollRestoration } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import styles from './Layout.module.css'

function Layout() {
  return (
    <div className={styles.layout}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}

export default Layout
