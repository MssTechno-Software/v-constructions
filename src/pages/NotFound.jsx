import { ArrowLeft, MapPinOff } from 'lucide-react'
import { Panel } from '../components/ui/Panel'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <Panel bodyClassName="p-0">
      <EmptyState
        icon={MapPinOff}
        title="Page not found"
        description="The page you are looking for does not exist or has moved."
        action={<Button icon={ArrowLeft} to="/">Back to overview</Button>}
      />
    </Panel>
  )
}
