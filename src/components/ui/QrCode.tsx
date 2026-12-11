import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

type Props = {
  texto: string
  /** Lado da imagem na tela, em pixels. */
  lado?: number
}

/*
  Gerado em PNG e exibido como imagem, e não como SVG injetado no documento.
  A imagem sai em 1024 pixels e é reduzida por CSS: fica nítida quando o docente
  projeta a tela para a turma, que é o uso previsto.
*/
export function QrCode({ texto, lado = 220 }: Props) {
  const [imagem, setImagem] = useState<string | null>(null)
  const [falhou, setFalhou] = useState(false)

  useEffect(() => {
    let ativo = true

    void QRCode.toDataURL(texto, {
      width: 1024,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#17231e', light: '#ffffff' },
    })
      .then((url) => {
        if (ativo) setImagem(url)
      })
      .catch((erro: unknown) => {
        console.error('[RePAL] falha ao gerar o QR:', erro)
        if (ativo) setFalhou(true)
      })

    return () => {
      ativo = false
    }
  }, [texto])

  if (falhou) {
    return (
      <p className="text-sm text-tinta-media">
        O QR não pôde ser gerado. Use o código ou o link abaixo.
      </p>
    )
  }

  return (
    <div
      className="rounded border border-traco bg-white p-3"
      style={{ width: lado, height: lado }}
    >
      {imagem && (
        <img
          src={imagem}
          alt="QR com o link para a turma responder"
          width={lado}
          height={lado}
          className="size-full"
        />
      )}
    </div>
  )
}
