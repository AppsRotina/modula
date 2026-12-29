/** Falar a lista: o celular transcreve a fala, o app separa os itens e a pessoa confere antes de pôr na lista. */
import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X } from 'lucide-react';
import { Botao } from '../../lib/ui';
import '../limpeza/limpeza.css';
import { novoId, type useCompras } from './dados';
import { adivinharCategoria, precoLembrado, qtd, semAcento, type Opcao } from './regras';
import { compradosDaFala, corrigirNome, itensDaFala } from './voz';

const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
/** Quanto veio, em g, ml ou unidades: base do preço por kg/L/cada. */
function baseDe(q: number, u: string): { base_qty: number | null; base_unit: 'g' | 'ml' | 'un' | null } {
  if (u === 'kg') return { base_qty: q * 1000, base_unit: 'g' };
  if (u === 'g') return { base_qty: q, base_unit: 'g' };
  if (u === 'L') return { base_qty: q * 1000, base_unit: 'ml' };
  if (u === 'ml') return { base_qty: q, base_unit: 'ml' };
  if (u === 'un') return { base_qty: q, base_unit: 'un' };
  if (u === 'dz') return { base_qty: q * 12, base_unit: 'un' };
  return { base_qty: null, base_unit: null };
}
const porBase = (total: number, q: number, u: string) => { const b = baseDe(q, u); if (!b.base_qty) return ''; const p = total / b.base_qty; return b.base_unit === 'un' ? `${reais(p)} cada` : `${reais(p * 1000)}/${b.base_unit === 'g' ? 'kg' : 'L'}`; };

type Rec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const Reconhecedor = (): (new () => Rec) | null =>
  ((window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition ?? null);

export function FalarLista({ c, opcoes, onFechar, onPronto }: { c: ReturnType<typeof useCompras>; opcoes: Opcao[]; onFechar: () => void; onPronto: (m: string) => void }) {
  const [modo, setModo] = useState<'lista' | 'comprei'>('lista');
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

  const conhecidos = [...new Set([...c.itens.map((i) => i.name), ...c.precos.map((p) => p.name), ...opcoes.map((o) => o.nome)])];
  const itens = modo === 'lista' ? itensDaFala(texto).map((x) => ({ ...x, name: corrigirNome(x.name, conhecidos) })) : [];
  const comprados = modo === 'comprei' ? compradosDaFala(texto).map((x) => ({ ...x, name: corrigirNome(x.name, conhecidos) })) : [];
  const qtos = modo === 'lista' ? itens.length : comprados.length;
  const registrar = () => {
    for (const it of comprados) {
      const op = opcoes.find((o) => semAcento(o.nome) === semAcento(it.name));
      const nome = op?.nome ?? it.name;
      const naLista = c.itens.find((i) => !i.in_cart && semAcento(i.name) === semAcento(nome));
      const base = baseDe(it.quantity, it.unit);
      if (naLista) c.salvar({ ...naLista, quantity: it.quantity, unit: it.unit, ...base, paid_price: it.total, in_cart: true });
      else c.salvar({
        id: novoId(), name: nome, quantity: it.quantity, unit: it.unit, category: op?.category ?? adivinharCategoria(nome), food_id: op?.food_id ?? null, ...base,
        expected_price: null, paid_price: it.total, in_cart: true, note: null,
      });
    }
    onPronto(`${comprados.length} produto(s) na cesta com o preço pago. Finalize a compra para guardar nos gastos.`);
  };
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
          <h2 id="voz-tit">{modo === 'lista' ? 'Falar a lista' : 'Falar o que comprei'}</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={() => { parar(); onFechar(); }}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          <div className="lar-chips" role="group" aria-label="O que vou falar">
            <button type="button" className="lar-chip" aria-pressed={modo === 'lista'} onClick={() => setModo('lista')}>O que vou comprar</button>
            <button type="button" className="lar-chip" aria-pressed={modo === 'comprei'} onClick={() => setModo('comprei')}>O que já comprei</button>
          </div>
          {R ? (
            <button type="button" className={`lar-voz__mic${ouvindo ? ' lar-voz__mic--on' : ''}`} onClick={ouvindo ? parar : ouvir} aria-pressed={ouvindo}>
              {ouvindo ? <MicOff size={32} aria-hidden /> : <Mic size={32} aria-hidden />}
              <span>{ouvindo ? 'Ouvindo… toque para parar' : texto ? 'Falar mais' : 'Toque e fale'}</span>
            </button>
          ) : (
            <p className="lar-dica">Toque na caixa abaixo e use o <b>microfone do teclado</b> para ditar a lista.</p>
          )}
          {modo === 'lista'
            ? <p className="lar-dica">Exemplo: <i>“dois quilos de arroz, um leite, meia dúzia de ovos e papel higiênico”</i>.</p>
            : <p className="lar-dica">Para cada produto fale <b>nome, quantidade e valor total</b>. Ex.: <i>“acém 574 gramas 28 e 64, costelinha 1 quilo e 126 24 e 66, pão 8 e 50”</i>. O preço por kg o app calcula.</p>}
          <label className="fin-field">
            <span className="fin-field__label">O que entendi (pode corrigir)</span>
            <textarea className="fin-input lar-nota__texto" rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Sua lista aparece aqui" />
          </label>
          {itens.length > 0 && (
            <ul className="lar-voz__itens" aria-label="Itens que vão para a lista">
              {itens.map((it, i) => <li key={i}><b>{it.name}</b><span>{qtd(it)}</span></li>)}
            </ul>
          )}
          {comprados.length > 0 && (
            <ul className="lar-voz__itens" aria-label="Produtos que vão para a cesta">
              {comprados.map((it, i) => <li key={i}><span className="lar-voz__nome"><b>{it.name}</b><small>{qtd(it)}{porBase(it.total, it.quantity, it.unit) ? ` · ${porBase(it.total, it.quantity, it.unit)}` : ''}</small></span><b>{reais(it.total)}</b></li>)}
              <li className="lar-voz__total"><span>Total</span><b>{reais(comprados.reduce((s, x) => s + x.total, 0))}</b></li>
            </ul>
          )}
          {modo === 'comprei' && texto.trim() && !comprados.length && <p className="lar-dica">Ainda não achei nenhum valor. Fale o preço depois de cada produto.</p>}
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
          <Botao variant="principal" disabled={!qtos || ouvindo} onClick={modo === 'lista' ? adicionar : registrar}>
            {modo === 'lista' ? (qtos ? `Adicionar ${qtos} item(ns)` : 'Adicionar à lista') : (qtos ? `Pôr ${qtos} produto(s) na cesta` : 'Pôr na cesta')}
          </Botao>
        </div>
      </div>
    </div>
  );
}
