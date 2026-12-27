import { useEffect, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import SearchDialog from '../search/SearchDialog.jsx'
import Rail from './Rail.jsx'
import styles from './Layout.module.css'

function Layout() {
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    function onKeyDown(event) {
      // a demo that holds the mouse is being played, so the keys are its own
      if (document.pointerLockElement) return
      const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
      const typing = event.target.closest?.(
        'input:not([type=radio], [type=range], [type=checkbox]), textarea',
      )
      if (!shortcut && (event.key !== '/' || typing)) return
      event.preventDefault()
      setSearching(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className={styles.layout}>
      <Rail onSearch={() => setSearching(true)} />
      <main>
        <Outlet />
      </main>
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
      <ScrollRestoration />
    </div>
  )
}

export default Layout
