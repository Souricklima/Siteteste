# Food Delivery Rush (protótipo)

Jogo 3D em terceira pessoa para validar o loop: pegar senha, entregar, roubar, emboscar. A cada poucos minutos entra um evento: Hora da Pizza (pilhas de pizza para a festa) ou o bolo especial (um item só, 3 minutos, e o destino muda quando junta gente). Um dia dura 12 minutos (`segPorHora`). HTML e three.js, sem etapa de build.

Rodar: `npm start` (ou qualquer servidor estático nesta pasta) e abrir `index.html`. Não abre direto do disco, porque usa módulos.

| Arquivo | O que tem |
| --- | --- |
| `js/regras.js` | Regras e economia. Os números de equilíbrio ficam em `CFG`, `PRATOS` e `VEICULOS`, no topo |
| `js/bots.js` | Decisões dos bots (honesto, ladrão, emboscador), dos guardas e nos eventos |
| `js/ajuda.js` | Assistência de controle: mira, puxão automático, direção, corrida no toque |
| `js/mundo.js` | Mapa, clientes premium, colisão e caminhos |
| `js/cena.js` | Desenho em 3D: ruas, casas, luz do dia, câmera |
| `js/estilo.js` | Luz em degraus, contorno e as formas básicas |
| `js/bonecos.js` | Entregadores e bikes. A tabela `GENTE` define o visual de cada um |
| `js/main.js` | Controles, interface e progresso salvo |

Medir o equilíbrio sem tela: `node testes/simular.mjs 15 1 honesto` (minutos, semente, papel do jogador).

Conferir pulo, empinada, drift, embalo, ficha suja, fornadas e destino do bolo: `node testes/manobras.mjs`.

Comparar perseguições com e sem assistência de controle: `node testes/controles.mjs`.
