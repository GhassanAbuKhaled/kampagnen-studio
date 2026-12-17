import { RotateCcwIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { CustomerDataReview } from '@/components/customer-data-review'
import { Button } from '@/components/ui/button'
import { createCampaign } from '@/lib/campaign/record'
import { NOT_SAVED, saveCampaign } from '@/lib/campaign/store'
import type { CustomerData, Decisions } from '@/lib/customer-data-schema'
import { nameOrDemo } from '@/lib/demo-name'

/**
 * After the run: the review with its open points. Confirming creates the
 * campaign record and opens it on the tab "Kampagne". Loaded only once a run
 * has started, so the first page stays small.
 */
export function ReviewStage({ data, name, onRestart }: { data: CustomerData; name: string; onRestart: () => void }) {
  const navigate = useNavigate()

  /** Step 3 is confirmed: one campaign record holds the data, the decisions and who confirmed them. */
  function confirm(decisions: Decisions) {
    const campaign = createCampaign(data, decisions, nameOrDemo(name))
    if (!saveCampaign(campaign)) {
      toast.error(NOT_SAVED)
      return
    }
    navigate(`/kampagne/${campaign.id}`, { state: { neu: true } })
  }

  return (
    <CustomerDataReview
      data={data}
      onConfirm={confirm}
      action={
        <Button variant="outline" size="sm" onClick={onRestart}>
          <RotateCcwIcon aria-hidden="true" />
          Neu starten
        </Button>
      }
    />
  )
}
