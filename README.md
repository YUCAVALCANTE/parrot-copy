# Parrot.copy

**Say it. Cut it. Test it.**

Numa cidade em quadrinhos, cada texto errado causa confusão no quadro seguinte. Com o papagaio Parrot, você escreve botões, avisos e erros que a pessoa certa entende e consegue seguir.

Site da ementa: https://yucavalcante.com/parrot-copy/

O jogo ainda está em desenho. Este repositório guarda, por enquanto, o site com a ementa do curso (10 mundos, em português e inglês). É uma proposta para a próxima leva da [Code Fauna](https://yucavalcante.com/code-fauna/).

## Como mexer no site

- Textos (PT e EN), mundos, atos e personagens: `conteudo/site.json`.
- Arte (mascote, fundo, personagens): `conteudo/arte/*.svg`; as imagens com textura ficam em `img/arte/`.
- Cores, fontes e animações do jogo: `css/tema.css`. Estrutura comum: `css/estilo.css`.
- Depois de mudar o conteúdo: `python3 scripts/gerar.py` (escreve o `index.html`; não edite o HTML à mão).
- Acessibilidade: `python3 -m http.server 8000` e `node testes/acessibilidade.mjs` (precisa de `playwright` e `axe-core`). O CI roda as duas conferências em todo PR.

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). Nome e logo seguem a política de marca da Code Fauna.
