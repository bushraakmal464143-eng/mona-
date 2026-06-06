import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import CaseDetailsPage from './pages/CaseDetailsPage'
import CaseFormPage from './pages/CaseFormPage'
import CasesPage from './pages/CasesPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route element={<HomePage />} path="/" />
            <Route element={<RegisterPage />} path="/register" />
            <Route element={<LoginPage />} path="/login" />

            <Route element={<ProtectedRoute />}>
              <Route element={<CasesPage />} path="/cases" />
              <Route element={<CaseFormPage />} path="/cases/new" />
              <Route element={<CaseDetailsPage />} path="/cases/:id" />
              <Route element={<CaseFormPage />} path="/cases/:id/edit" />
            </Route>

            <Route element={<Navigate replace to="/" />} path="*" />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
