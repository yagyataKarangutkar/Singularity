import { useParams } from 'react-router-dom'
import Card from '../../components/shared/Card'

export default function FamilyPage() {
  const { token } = useParams()
  return (
    <Card>
      <h1 className="font-heading text-2xl font-semibold text-navy">
        /family/:token
      </h1>
      {token ? <p className="mt-2 text-sm text-navy/70">Token: {token}</p> : null}
    </Card>
  )
}
