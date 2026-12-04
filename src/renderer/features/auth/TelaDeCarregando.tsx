// Mostrada enquanto o app descobre se já tem alguém logado.
export default function TelaDeCarregando() {
  return (
    <main className="flex h-screen flex-col items-center justify-center gap-4 bg-fundo-escuro">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-borda border-t-destaque" />
      <p className="text-sm text-texto-apagado">Carregando a Cúpula…</p>
    </main>
  )
}
