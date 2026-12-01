import { AlertTriangle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'

export function DuplicateVerseModal({
  open,
  referenceLabel,
  translation,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Versículo já cadastrado"
      icon={<AlertTriangle className="h-7 w-7" />}
      size="sm"
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Entendi
        </Button>
      }
    >
      <div className="space-y-3 text-sm font-semibold leading-relaxed text-ink-soft">
        <p>
          Já existe um versículo com a referência{' '}
          <strong className="text-ink">{referenceLabel}</strong>
          {translation ? (
            <>
              {' '}
              na versão <strong className="text-ink">{translation}</strong>
            </>
          ) : null}
          . Não é permitido cadastrar duplicatas da mesma referência na mesma
          versão.
        </p>
        <p>
          Você pode cadastrar <strong className="text-ink">{referenceLabel}</strong>{' '}
          em outra versão da Bíblia. Se quiser substituir a versão existente,
          edite o versículo na galeria.
        </p>
      </div>
    </Modal>
  )
}
