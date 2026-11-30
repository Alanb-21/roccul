import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/app/Shell'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Alerts } from '@/pages/Alerts'
import { Commercial } from '@/pages/Commercial'
import { Hire } from '@/pages/Hire'
import { Job } from '@/pages/Job'
import { Overview } from '@/pages/Overview'
import { Sources } from '@/pages/Sources'
import { DemoProvider } from '@/state'

export default function App() {
  return (
    <DemoProvider>
      <TooltipProvider delayDuration={400}>
        <BrowserRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Overview />} />
              <Route path="commercial" element={<Commercial />} />
              <Route path="jobs/:id" element={<Job />} />
              <Route path="hire" element={<Hire />} />
              <Route path="alerts" element={<Alerts />} />
              <Route path="sources" element={<Sources />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
      </TooltipProvider>
    </DemoProvider>
  )
}
