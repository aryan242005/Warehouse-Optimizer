import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './context/ThemeContext'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Packages from './pages/Packages'
import Optimizer from './pages/Optimizer'
import Results from './pages/Results'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="flex h-screen bg-surface-900 text-white overflow-hidden font-sans">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Navbar />
            <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
              <Routes>
                <Route path="/"          element={<Dashboard />} />
                <Route path="/packages"  element={<Packages />} />
                <Route path="/optimizer" element={<Optimizer />} />
                <Route path="/results"   element={<Results />} />
                <Route path="*"          element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a2236',
              color: '#fff',
              border: '1px solid #2c3a52',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </ThemeProvider>
  )
}
