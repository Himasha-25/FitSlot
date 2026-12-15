import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} FitSlot — University Coursework Project</p>
      <p>Demo data only. Not a real booking service.</p>
    </footer>
  )
}
