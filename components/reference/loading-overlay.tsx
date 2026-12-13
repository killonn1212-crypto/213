import { cn } from '@/lib/utils'

export function LoadingOverlay({ className }: { className?: string }) {
  return (
    <div className={cn('reference-loading-overlay', className)} role="status" aria-label="載入中">
      <span className="reference-spinner" aria-hidden="true" />
      <span className="sr-only">Loading ...</span>
    </div>
  )
}
