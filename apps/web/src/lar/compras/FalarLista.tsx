/** Falar a lista: o celular transcreve a fala, o app separa os itens e a pessoa confere antes de pôr na lista. */
import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X } from 'lucide-react';
import { Botao } from '../../lib/ui';
import { novoId, type useCompras } from './dados';
import { adivinharCategoria, precoLembrado, qtd, semAcento, type Opcao } from './regras';
import { itensDaFala } from './voz';

type Rec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const Reconhecedor = (): (new () => Rec) | null =>
  ((window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition ?? null);

export function FalarLista({ c, opcoes, onFechar, onPronto }: { c: ReturnType<typeof useCompras>; opcoes: Opcao[]; onFechar: () => void; onPronto: (m: string) => void }) {
  const [texto, setTexto] = useState('');
  const [ouvindo, setOuvindo] = useState(false);
  const [erro, setErro] = useState('');
  const rec = useRef<Rec | null>(null);
  const base = useRef('');
  const R = Reconhecedor();

  const ouvir = () => {
    if (!R) return;
    const r = new R();
    r.lang = 'pt-BR'; r.interimResults = true; r.continuous = true;
    base.current = texto ? `${texto.trim()}, ` : '';
    r.onresult = (e) => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) t += `${e.results[i][0].transcript} `;
      setTexto(base.current + t.trim());
    };
    r.onerror = (e) => { setErro(e.error === 'not-allowed' ? 'O app não tem permissão para usar o microfone. Libere nas configurações do navegador.' : 'Não consegui ouvir. Tente de novo ou use o microfone do teclado.'); setOuvindo(false); };
    r.onend = () => setOuvindo(false);
    rec.current = r; setErro(''); setOuvindo(true); r.start();
  };
  const parar = () => rec.current?.stop();
  useEffect(() => () => rec.current?.stop(), []);

  const itens = itensDaFala(texto);
  const adicionar = () => {
    for (const it of itens) {
      const op = opcoes.find((o) => semAcento(o.nome) === semAcento(it.name));
      const nome = op?.nome ?? it.name;
      const igual = c.itens.find((i) => !i.in_cart && semAcento(i.name) === semAcento(nome));
      if (igual) c.salvar({ ...igual, quantity: igual.unit === it.unit ? igual.quantity + it.quantity : it.quantity, unit: it.unit });
      else c.salvar({
        id: novoId(), name: nome, quantity: it.quantity, unit: it.unit, category: op?.category ?? adivinharCategoria(nome), food_id: op?.food_id ?? null,
        expected_price: precoLembrado(c.precos, { name: nome, food_id: op?.food_id ?? null, unit: it.unit }), paid_price: null, in_cart: false, note: null,
      });
    }
    onPronto(`${itens.length} item(ns) adicionado(s) à lista.`);
  };

  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="voz-tit">
        <div className="lar-sheet__topo">
          <h2 id="voz-tit">Falar a lista</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={() => { parar(); onFechar(); }}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          {R ? (
            <button type="button" className={`lar-voz__mic${ouvindo ? ' lar-voz__mic--on' : ''}`} onClick={ouvindo ? parar : ouvir} aria-pressed={ouvindo}>
              {ouvindo ? <MicOff size={32} aria-hidden /> : <Mic size={32} aria-hidden />}
              <span>{ouvindo ? 'Ouvindo… toque para parar' : texto ? 'Falar mais' : 'Toque e fale'}</span>
            </button>
          ) : (
            <p className="lar-dica">Toque na caixa abaixo e use o <b>microfone do teclado</b> para ditar a lista.</p>
          )}
          <p className="lar-dica">Exemplo: <i>“dois quilos de arroz, um leite, meia dúzia de ovos e papel higiênico”</i>.</p>
          <label className="fin-field">
            <span className="fin-field__label">O que entendi (pode corrigir)</span>
            <textarea className="fin-input lar-nota__texto" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Sua lista aparece aqui" />
          </label>
          {itens.length > 0 && (
            <ul className="lar-voz__itens" aria-label="Itens que vão para a lista">
              {itens.map((it, i) => <li key={i}><b>{it.name}</b><span>{qtd(it)}</span></li>)}
            </ul>
          )}
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
          <Botao variant="principal" disabled={!itens.length || ouvindo} onClick={adicionar}>
            {itens.length ? `Adicionar ${itens.length} item(ns)` : 'Adicionar à lista'}
          </Botao>
        </div>
      </div>
    </div>
  );
}
