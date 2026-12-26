import { Component, lazy, Suspense } from 'react'
const Cubes = lazy(() => import('./ui/background-cubes-grid').then((m) => ({ default: m.BackgroundCubesGrid })))
// Decoration only: if WebGL or the download fails, the checker carries on without it.
class Safe extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}
const enabled = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches

export default function Backdrop() {
  if (!enabled) return null
  return (
    <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-80 opacity-70 [mask-image:linear-gradient(black_40%,transparent)]">
      <Safe><Suspense fallback={null}><Cubes idleRipples={false} cellSize={90} /></Suspense></Safe>
    </div>
  )
}
