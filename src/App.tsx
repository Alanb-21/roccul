import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/app/Shell'
import { Toaster } from '@/components/ui/sonner'
import { Alerts } from '@/pages/Alerts'
import { Commercial } from '@/pages/Commercial'
import { Hire } from '@/pages/Hire'
import { Job } from '@/pages/Job'
import { Overview } from '@/pages/Overview'
import { Sources } from '@/pages/Sources'
import { Company } from '@/pages/Company'
import { Payments } from '@/pages/Finance'
import { Quality } from '@/pages/Quality'
import { Safety } from '@/pages/Safety'
import { Subcontractors } from '@/pages/Subcontractors'
import { Tenders } from '@/pages/Tenders'
import { Today } from '@/pages/Today'
import { DemoProvider } from '@/state'

export default function App() {
  return (
    <DemoProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Navigate to="/today" replace />} />
              <Route path="overview" element={<Overview />} />
              <Route path="today" element={<Today />} />
              <Route path="payments" element={<Payments />} />
              <Route path="tenders" element={<Tenders />} />
              <Route path="safety" element={<Safety />} />
              <Route path="quality" element={<Quality />} />
              <Route path="subcontractors" element={<Subcontractors />} />
              <Route path="company" element={<Company />} />
              <Route path="commercial" element={<Commercial />} />
              <Route path="jobs/:id" element={<Job />} />
              <Route path="hire" element={<Hire />} />
              <Route path="alerts" element={<Alerts />} />
              <Route path="sources" element={<Sources />} />
              <Route path="*" element={<Navigate to="/today" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
    </DemoProvider>
  )
}
