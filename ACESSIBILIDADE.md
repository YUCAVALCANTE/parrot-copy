# Acessibilidade · Parrot.copy

Meta: WCAG 2.2 nível AA no jogo, na ementa, nas aulas e na página 404. Este documento conta o que foi conferido e o que falta. **Não é uma declaração de conformidade.**

## Conferido em 02/01/2027

- **Teste automático** (`testes/acessibilidade.mjs`, em todo pull request): axe-core com as regras WCAG 2.0 a 2.2, A e AA, mais boas práticas, em computador (1280 × 900), iPhone 13 emulado e 320 px, em português (com movimento reduzido) e inglês. Passa por início, mundo, guia, selos, oficina livre, o papagaio, fontes, certificado, revisão, projeto, edição e cada tipo de exercício, antes de responder, com aviso e com acerto. Resultado: zero problemas.
- O mesmo teste reprova rolagem lateral e alvo de toque menor que 24 × 24 px.
- **Jogo inteiro** (`testes/jogo.mjs`): as 30 missões, o projeto, a oficina livre e a falha de rede com "Tentar de novo".

## O que o jogo faz

- Tudo funciona por teclado; nada exige arrastar. A ordem se muda com botões Subir e Descer.
- As telas de celular das tiras são texto de verdade, não imagem: o leitor de tela lê, e a letra maior cresce junto.
- Nos balões, quem fala é dito antes da fala para quem usa leitor de tela.
- Cada campo de escrita tem nome, limite e contagem ligados a ele. O retorno depois de rodar a tira é anunciado.
- Trechos cortados são botões com estado, além do risco. Acerto e erro têm símbolo e texto, além da cor.
- Os desenhos decorativos têm texto alternativo vazio; o que importa na cena está escrito na legenda.
- Texto maior, mais contraste, animações e sons nos ajustes. "Reduzir movimento" do sistema é respeitado.
- Sem tempo, ranking ou perda por ficar dias sem jogar.
- As aulas funcionam sem JavaScript.

## Falta

- Testar com leitores de tela de verdade (NVDA, VoiceOver e TalkBack).
- Testar com pessoas do público e em celulares reais, com zoom de 200%.

Encontrou uma barreira? Abra uma issue contando o aparelho, o navegador e a tela.
