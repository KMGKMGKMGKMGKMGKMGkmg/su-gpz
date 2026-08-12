import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Needs from './pages/Needs'
import MarketAnalysis from './pages/MarketAnalysis'
import GpzFormation from './pages/GpzFormation'
import Adjustments from './pages/Adjustments'
import Execution from './pages/Execution'
import Reports from './pages/Reports'
import ArchivePage from './pages/Archive'
import YearlyTimeline from './pages/YearlyTimeline'
import Divisions from './pages/Divisions'
import Directories from './pages/Directories'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage from './pages/SettingsPage'
import HelpPage from './pages/HelpPage'

export default function App() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="scrollbar-thin flex-1 overflow-y-auto p-5">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/needs" element={<Needs />} />
            <Route path="/market-analysis" element={<MarketAnalysis />} />
            <Route path="/gpz" element={<GpzFormation />} />
            <Route path="/adjustments" element={<Adjustments />} />
            <Route path="/execution" element={<Execution />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/timeline" element={<YearlyTimeline />} />
            <Route path="/divisions" element={<Divisions />} />
            <Route path="/directories" element={<Directories />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/help" element={<HelpPage />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
