# Parrot.copy

**Diga. Corte. Teste.** · *Say it. Cut it. Test it.*

Jogo gratuito e bilíngue (PT/EN) para aprender **UX writing**, a escrita dos textos de tela: botões, rótulos, formulários, mensagens de erro, avisos, tom de voz, acessibilidade, preço, consentimento, guia de escrita e teste com leitores. Numa cidade em quadrinhos, você escreve e o quadro seguinte mostra o que a pessoa entendeu. É o 53º jogo da [Code Fauna](https://yucavalcante.com/code-fauna/).

- Jogar: https://yucavalcante.com/parrot-copy/
- Ementa: https://yucavalcante.com/parrot-copy/ementa/
- Aulas para ler, sem JavaScript: https://yucavalcante.com/parrot-copy/aulas/

## O que tem

- 10 mundos, 30 missões, um caso novo em cada uma e um projeto final com nota. Cerca de 14 horas.
- **Tiras**: a situação, a tela, a prancheta e o final. O final muda conforme o texto: falta informação, sobra texto, ação ambígua ou tom fora do lugar.
- **Escrita livre conferida**: o jogo procura ideias (prazo, motivo, saída), aceita muitas formas de dizer e mostra outros exemplos. Na segunda tentativa, quem escreveu pode dizer que a ideia já está lá.
- **Cortar, montar, achar o problema na tela e testar com leitores**: escolher a pergunta do teste, ler cinco respostas e dizer o que dá para concluir.
- **Projeto final**: reescrever um serviço inteiro. No meio do trabalho, uma regra muda. Sai uma edição com o antes e o depois, para imprimir ou baixar.
- **Oficina livre**: régua com leitura em voz alta, criador de tiras (PNG) e um modelo para reescrever um serviço seu, com guia em Markdown.
- Certificado, revisão espaçada, "Já sei um pouco" e conta.

## Como mexer

Site estático, sem etapa de build. Para abrir: `python3 -m http.server 8765` na raiz.

| Onde | O quê |
| --- | --- |
| `ferramentas/ato1.py` a `ato3.py`, `projeto_final.py` | missões e projeto, nos dois idiomas, com respostas boas e ruins de cada exercício de escrita |
| `ferramentas/gerar_conteudo.py`, `gerar_paginas.py` | escrevem `conteudo/jogo.json`, `testes/escrita.json` e as páginas |
| `ferramentas/arte/` | desenha e imprime cenas, personagens e peças, com retícula e tinta fora do registro |
| `js/jogo/checador.js` | o conferidor de texto livre (o mesmo no jogo e no teste) |
| `js/jogo/escrita.js`, `tela.js`, `regua.js` | os exercícios de escrita, a tela de celular e a régua |
| `js/jogo/projeto.js`, `edicao.js`, `oficina.js` | o projeto final, a edição com antes e depois e a oficina livre |

## Testes

```sh
python3 ferramentas/gerar_conteudo.py --conferir && python3 ferramentas/gerar_paginas.py --conferir
python3 ferramentas/conferir_respostas.py
node testes/escrita.mjs && node testes/esquema.mjs && node testes/niveis.mjs
mkdir -p code-fauna/js && echo "// vazio" > code-fauna/js/medicao.js
npm install --no-save playwright axe-core && python3 -m http.server 8765 &
for t in jogo teimoso cuidados conta aparelhos espera porta acessibilidade; do node testes/$t.mjs; done
```

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Fontes tipográficas sob SIL OFL (`fontes/`). Nome e logo seguem a política de marca da Code Fauna.
