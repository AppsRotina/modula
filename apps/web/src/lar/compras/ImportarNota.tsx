/** Importar nota fiscal: a pessoa cola o texto da consulta da NFC-e e o app marca o que comprou, com o preço pago. */
import { useState } from 'react';
import { Check, ClipboardPaste, Plus, X } from 'lucide-react';
import { Botao } from '../../lib/ui';
import { novoId, type useCompras } from './dados';
import { casarNota, itemImportado, lerNota, nomeBonito, type Importacao } from './nota';
import { reais } from './regras';

export function ImportarNota({ c, onFechar, onPronto }: { c: ReturnType<typeof useCompras>; onFechar: () => void; onPronto: (msg: string) => void }) {
  const [texto, setTexto] = useState('');
  const [lidos, setLidos] = useState<Importacao[] | null>(null);
  const [fora, setFora] = useState<Set<number>>(new Set());
  const [erro, setErro] = useState('');

  const ler = (t = texto) => {
    const n = lerNota(t);
    if (!n.length) { setErro('Não encontrei produtos nesse texto. Confira se copiou a página toda depois de tocar em Visualizar.'); return; }
    setErro(''); setFora(new Set()); setLidos(casarNota(n, c.itens));
  };
  const colar = async () => {
    try { const t = await navigator.clipboard.readText(); setTexto(t); ler(t); }
    catch { setErro('O celular não deixou colar direto. Toque e segure na caixa de texto e escolha Colar.'); }
  };
  const confirmar = () => {
    const escolhidos = lidos!.filter((_, i) => !fora.has(i));
    for (const imp of escolhidos) c.salvar(itemImportado(imp, novoId));
    const marcados = escolhidos.filter((x) => x.item).length;
    onPronto(`${escolhidos.length} produto(s) da nota foram para a cesta${marcados ? ` (${marcados} já estavam na lista)` : ''}. Os preços ficam guardados ao finalizar a compra.`);
  };
  const total = lidos ? lidos.reduce((s, x, i) => s + (fora.has(i) ? 0 : x.nota.total), 0) : 0;

  return (
    <div className="lar-sheet__fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="lar-sheet" role="dialog" aria-modal="true" aria-labelledby="nota-tit">
        <div className="lar-sheet__topo">
          <h2 id="nota-tit">Importar nota fiscal</h2>
          <button type="button" className="lar-icone-btn" aria-label="Fechar" onClick={onFechar}><X size={22} aria-hidden /></button>
        </div>
        <div className="lar-sheet__corpo">
          {!lidos ? (
            <>
              <ol className="lar-nota__passos">
                <li>Aponte a <b>câmera do celular</b> para o QR Code do cupom e abra o link.</li>
                <li>Marque <b>“Não sou um robô”</b> e toque em <b>Visualizar</b>.</li>
                <li>Segure o dedo no texto, toque em <b>Selecionar tudo</b> e depois em <b>Copiar</b>.</li>
                <li>Volte aqui e toque em <b>Colar a nota</b>.</li>
              </ol>
              <Botao variant="principal" icon={ClipboardPaste} onClick={colar}>Colar a nota</Botao>
              <label className="fin-field">
                <span className="fin-field__label">Ou cole aqui</span>
                <textarea className="fin-input lar-nota__texto" rows={4} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Cole o texto da página da nota" />
              </label>
              {texto.trim() && <Botao onClick={() => ler()}>Ler o texto</Botao>}
            </>
          ) : (
            <>
              <p className="lar-apoio"><b>{lidos.length - fora.size}</b> de {lidos.length} produtos · <b>{reais(total)}</b>. Desmarque o que não quer trazer.</p>
              <ul className="lar-nota__lista">
                {lidos.map((x, i) => {
                  const on = !fora.has(i);
                  return (
                    <li key={i}>
                      <label>
                        <input type="checkbox" checked={on} onChange={() => { const s = new Set(fora); if (on) s.add(i); else s.delete(i); setFora(s); }} />
                        <span>
                          <b>{nomeBonito(x.nota.nome)}</b>
                          <small>{x.nota.quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} {x.nota.unidade.toLowerCase()} · {reais(x.nota.total)}</small>
                          <small className={x.item ? 'lar-nota__casou' : 'lar-nota__novo'}>
                            {x.item ? <><Check size={13} aria-hidden /> marca “{x.item.name}” da lista</> : <><Plus size={13} aria-hidden /> entra como item novo</>}
                          </small>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <Botao variant="principal" disabled={fora.size === lidos.length} onClick={confirmar}>Colocar na cesta</Botao>
              <button type="button" className="lar-link" onClick={() => setLidos(null)}>Colar outra nota</button>
            </>
          )}
          {erro && <p className="estado estado--erro" role="alert">{erro}</p>}
        </div>
      </div>
    </div>
  );
}
