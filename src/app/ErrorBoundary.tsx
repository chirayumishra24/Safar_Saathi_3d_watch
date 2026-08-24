import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode; fallback: (message: string) => ReactNode }
type State = { message: string | null }

/**
 * Keeps a rendering failure from turning the stage black mid-demo (spec §44).
 * Whatever breaks, the judge still sees something intelligible.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { message: null }

  static getDerivedStateFromError(error: Error): State {
    return { message: error.message || 'Unexpected error' }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error('[SafarSaathi]', error, info.componentStack)
  }

  render(): ReactNode {
    if (this.state.message) return this.props.fallback(this.state.message)
    return this.props.children
  }
}
