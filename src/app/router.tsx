import { createHashRouter } from 'react-router'
import { CheckInPage } from '../features/check-in/CheckInPage'
import { GoToHospitalPage } from '../features/escalation/GoToHospitalPage'
import TodayPage from '../features/today/TodayPage'
import { AppShell } from './AppShell'

export const router = createHashRouter([
  {
    path: '/',
    Component: AppShell,
    children: [
      { index: true, Component: TodayPage },
      { path: 'check-in', Component: CheckInPage },
      { path: 'hospital', Component: GoToHospitalPage },
      {
        path: 'history',
        lazy: async () => ({ Component: (await import('../features/history/HistoryPage')).default }),
      },
      {
        path: 'summary',
        lazy: async () => ({ Component: (await import('../features/summary/DoctorSummaryPage')).default }),
      },
      {
        path: 'patient',
        lazy: async () => ({ Component: (await import('../features/patient/PatientSetupPage')).default }),
      },
    ],
  },
  {
    path: '/welcome',
    lazy: async () => ({ Component: (await import('../features/access/WelcomePage')).default }),
  },
  {
    path: '/doctor/sign-in',
    lazy: async () => ({ Component: (await import('../features/access/DoctorSignInPage')).default }),
  },
  {
    path: '/doctor',
    lazy: async () => ({ Component: (await import('../features/doctor/DoctorShell')).default }),
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('../features/doctor/DoctorDashboardPage')).default }),
      },
      {
        path: 'patients/:patientId',
        lazy: async () => ({ Component: (await import('../features/doctor/DoctorPatientPage')).default }),
      },
    ],
  },
])
