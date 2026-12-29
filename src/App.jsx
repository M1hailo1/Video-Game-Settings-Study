import { createHashRouter, RouterProvider } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import MainMenuPage from './pages/MainMenuPage.jsx'
import SettingPage from './pages/SettingPage.jsx'
import GuidePage from './pages/GuidePage.jsx'
import FramePage from './pages/FramePage.jsx'
import GlossaryPage from './pages/GlossaryPage.jsx'
import MyPcPage from './pages/MyPcPage.jsx'
import PlaygroundPage from './pages/PlaygroundPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// hash router because GitHub Pages 404s on refresh of non-root paths
const router = createHashRouter([
  { path: '/', element: <MainMenuPage /> },
  {
    element: <Layout />,
    children: [
      { path: '/settings', element: <HomePage /> },
      { path: '/settings/:settingId', element: <SettingPage /> },
      { path: '/guide', element: <GuidePage /> },
      { path: '/frame', element: <FramePage /> },
      { path: '/glossary', element: <GlossaryPage /> },
      { path: '/my-pc', element: <MyPcPage /> },
      { path: '/playground', element: <PlaygroundPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
