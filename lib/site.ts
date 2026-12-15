/** Quem criou o EstudAI: o crédito do rodapé e a metadata. */
export const AUTHOR = {
  name: "ejunior95",
  github: "https://github.com/ejunior95",
  linkedin: "https://www.linkedin.com/in/deved-jr100",
  portfolio: "https://ejunior95.com",
} as const;

/**
 * O Pix de apoio ao projeto. Nada aqui é segredo: vai no QR Code que a página
 * mostra. `copyPaste` e o SVG em `qrCode` codificam o mesmo conteúdo, com a
 * chave aleatória: mude os dois juntos.
 */
export const PIX = {
  /** Quem recebe, para o aluno conferir no banco. */
  receiverName: "Edvaldo de Ramos Junior",
  qrCode: "/pix/qrcode.svg",
  copyPaste:
    "00020126580014br.gov.bcb.pix01369fcbdddf-e373-454d-a751-2c14441f84fd5204000053039865802BR5923Edvaldo de Ramos Junior6008Sorocaba62070503***63045A60",
} as const;
