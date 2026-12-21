import { Component, type ReactNode } from 'react'
import { LearningStatus } from '../../features/learning/LearningStatus'
import { useOnline } from '../../shared/ui/useOnline'

export function RouteStatus({ kind }: { kind: 'missing' | 'locked' | 'error' | 'loading' }) {
  const online = useOnline()
  if (kind === 'error')
    return (
      <LearningStatus kind={online ? 'crash' : 'offline'} retry={() => location.reload()} />
    )
  return <LearningStatus kind={kind} />
}
export class RouteBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <RouteStatus kind="error" /> : this.props.children
  }
}
