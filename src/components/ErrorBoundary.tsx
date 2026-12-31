import { Component, type ErrorInfo, type ReactNode } from 'react'
import { createI18n, type Lang } from '../i18n'

interface Props {
  lang: Lang
  /** Called when the user asks to start over. */
  onReset: () => void
  children: ReactNode
}

interface State {
  error: Error | null
}

/** Catches render errors so a bad link or stored state shows a recovery screen, not a blank page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Panchang render failed', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    const { t } = createI18n(this.props.lang)
    return (
      <div role="alert" className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">{t('appError')}</h1>
        <p className="mt-3 text-sm text-ink-muted">{t('appErrorBody')}</p>
        <p className="mt-2 break-words font-mono text-xs text-ink-faint">{this.state.error.message}</p>
        <button
          type="button"
          className="btn-outline mt-6 px-4 py-2 text-sm"
          onClick={() => {
            this.setState({ error: null })
            this.props.onReset()
          }}
        >
          {t('appErrorReset')}
        </button>
      </div>
    )
  }
}
