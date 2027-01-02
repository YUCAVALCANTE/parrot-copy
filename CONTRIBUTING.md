# Como contribuir

1. Abra uma issue contando o que quer mudar.
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`, dizendo o que muda e como testar.
3. Missões ficam em `ferramentas/ato1.py` a `ato3.py`; o projeto, em `ferramentas/projeto_final.py`. Depois de editar:

   ```sh
   python3 ferramentas/gerar_conteudo.py
   python3 ferramentas/gerar_paginas.py
   python3 ferramentas/conferir_respostas.py
   node testes/escrita.mjs
   ```

   Nunca edite à mão `conteudo/jogo.json`, `testes/escrita.json`, `index.html`, `ementa/`, `aulas/` ou `404.html`. Ao mudar `css/`, suba `V` em `gerar_paginas.py`.
4. Rode os testes do README. O check `conteudo` precisa passar.

## O jogo recusou um texto bom?

É a contribuição mais útil. Abra uma issue com a missão, o idioma e o seu texto. O conserto costuma ser um padrão novo na regra e a sua frase entre as respostas boas do exercício.

## Regras de conteúdo

- Todo texto em português e inglês. Linguagem simples; termo técnico explicado na hora.
- Todo exercício de escrita traz pelo menos dois exemplos diferentes, três respostas boas e três ruins por idioma. Cada ruim diz em que regra para.
- Uma regra explica o que a pessoa não entendeu, e não só o que o texto deixou de ter.
- Certo e errado se dizem com símbolo e texto, nunca só com cor.
- Lei, norma e fonte entram com link e data em `js/jogo/paginas.js`.
- Notícia difícil se trata com respeito. Ninguém vira piada por ler devagar, ter sotaque ou não saber usar o celular.

O currículo segue o [GDD do Parrot.copy](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/parrot-copy.md).

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
