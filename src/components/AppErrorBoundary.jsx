import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class AppErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidCatch(error) {
    // Keep production errors visible in the browser console for diagnostics.
    console.error('Rental Drive render error:', error)
  }

  render() {
    if (this.state.failed) return <main className="route-message"><span>AN UNEXPECTED DETOUR</span><h1>We hit a snag.</h1><p>This page could not be displayed. Return home and try again.</p><Link to="/">Return to Rental Drive</Link></main>
    return this.props.children
  }
}
