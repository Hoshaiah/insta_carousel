import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { FlashProvider } from './contexts/FlashContext'
import { AccountProvider } from './contexts/AccountContext'
import SidebarLayout from './components/SidebarLayout'
import CalendarPage from './pages/CalendarPage'
import PostsPage from './pages/PostsPage'
import GridPreviewPage from './pages/GridPreviewPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage from './pages/SettingsPage'
import AccountConnectPage from './pages/AccountConnectPage'
import CreatePostPage from './pages/CreatePostPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <FlashProvider>
        <AccountProvider>
          <Routes>
            <Route element={<SidebarLayout />}>
              <Route path="/" element={<CalendarPage />} />
              <Route path="/posts" element={<PostsPage />} />
              <Route path="/posts/new" element={<CreatePostPage />} />
              <Route path="/grid" element={<GridPreviewPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/connect" element={<AccountConnectPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AccountProvider>
      </FlashProvider>
    </BrowserRouter>
  )
}
