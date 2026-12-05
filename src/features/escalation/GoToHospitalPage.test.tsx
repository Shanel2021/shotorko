import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { GoToHospitalPage } from './GoToHospitalPage'

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <GoToHospitalPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('GoToHospitalPage', () => {
  it('always offers both emergency call buttons, before any data loads', () => {
    renderPage()
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(links).toContain('tel:999')
    expect(links).toContain('tel:16263')
  })

  it('names the screen in plain words', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('এখনই হাসপাতালে যান')
  })
})
