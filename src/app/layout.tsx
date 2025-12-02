import '../styles/globals.css'

export const metadata = {
  title: 'Finance Recovery Agent',
  description: 'AI Collections Text Agent - Riverline-style MVP',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <div className="navbar-container">
            <div className="navbar-logo">Finance Recovery Agent</div>
            <ul className="navbar-menu">
              <li><a href="/" className="navbar-link">Dashboard</a></li>
              <li><a href="/borrowers" className="navbar-link">Borrowers</a></li>
              <li><a href="/campaigns" className="navbar-link">Campaigns</a></li>
            </ul>
          </div>
        </nav>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  )
}
