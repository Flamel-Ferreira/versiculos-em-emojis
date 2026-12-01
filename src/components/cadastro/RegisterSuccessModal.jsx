import { CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'

export function RegisterSuccessModal({
  open,
  referenceLabel,
  onClose,
  onContinue,
  title = 'Versículo cadastrado com sucesso! 🎉',
  primaryLabel = 'Continuar cadastrando',
  secondaryLabel = 'Ir para a galeria',
}) {
  const navigate = useNavigate()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={referenceLabel}
      size="sm"
      icon={<CheckCircle2 className="h-7 w-7" />}
    >
      <div className="flex flex-col gap-3">
        <Button variant="accent" fullWidth onClick={onContinue}>
          {primaryLabel}
        </Button>
        <Button
          variant="secondary"
          fullWidth
          onClick={() => navigate('/versiculos')}
        >
          {secondaryLabel}
        </Button>
      </div>
    </Modal>
  )
}
