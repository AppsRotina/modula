import { Component, type ReactNode } from 'react';

/** Se uma área quebrar, mostra o motivo (em vez de deixar o meio da tela vazio). */
export class ErroArea extends Component<{ children: ReactNode }, { erro: Error | null }> {
  state = { erro: null as Error | null };
  static getDerivedStateFromError(erro: Error) { return { erro }; }
  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div className="lar-pagina" role="alert">
        <h1>Esta tela não abriu</h1>
        <p>Toque em Recarregar. Se continuar, mande uma foto desta mensagem.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--fin-realce)', padding: 12, borderRadius: 12, fontSize: 13 }}>
          {String(this.state.erro?.message || this.state.erro)}{'\n'}{navigator.userAgent}
        </pre>
        <button type="button" className="fin-btn fin-btn--principal" onClick={() => location.reload()}>Recarregar</button>
      </div>
    );
  }
}
