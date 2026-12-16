import { Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from './store'
import Landing from './auth/Landing'
import SignIn from './auth/SignIn'
import { CreatePassword, ExistingPassword, ResetPassword } from './auth/PasswordSteps'
import Verify from './auth/Verify'
import Profile from './auth/Profile'
import Website from './auth/Website'
import AppShellRoutes from './bookings/AppShellRoutes'
import DemoPanel from './DemoPanel'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signin/password" element={<ExistingPassword />} />
        <Route path="/signup/password" element={<CreatePassword />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/onboarding/profile" element={<Profile />} />
        <Route path="/onboarding/website" element={<Website />} />
        <Route path="/app/*" element={<AppShellRoutes />} />
        <Route path="/bookings/*" element={<Navigate to="/app/bookings" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DemoPanel />
    </StoreProvider>
  )
}
