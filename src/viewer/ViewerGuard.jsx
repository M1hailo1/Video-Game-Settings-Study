import { Component } from 'react'
import ViewerProblem from './ViewerProblem.jsx'
import { ReportLostContext } from './viewerGuardContext.js'

function hasWebGL() {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}

// Keeps a broken demo from taking the whole page down, so the theory stays readable.
// A class because React has no hook for catching errors
class ViewerGuard extends Component {
  state = { problem: null }

  static getDerivedStateFromError() {
    return { problem: hasWebGL() ? 'crashed' : 'unsupported' }
  }

  reportLost = () => this.setState({ problem: 'lost' })

  retry = () => {
    // a demo file that failed to download stays failed until the page is loaded again
    if (this.state.problem === 'crashed') window.location.reload()
    else this.setState({ problem: null })
  }

  render() {
    const { problem } = this.state
    if (problem && 'fallback' in this.props) return this.props.fallback
    if (problem) return <ViewerProblem problem={problem} onRetry={this.retry} />
    return <ReportLostContext value={this.reportLost}>{this.props.children}</ReportLostContext>
  }
}

export default ViewerGuard
