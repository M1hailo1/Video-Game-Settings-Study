import { Outlet, ScrollRestoration } from 'react-router'
import Rail from './Rail.jsx'
import styles from './Layout.module.css'

function Layout() {
  return (
    <div className={styles.layout}>
      <Rail />
      <main>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}

export default Layout
