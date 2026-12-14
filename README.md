# Casa del Raro: loja online

Loja da **Casa del Raro** (perfumes importados, atacado e varejo, Paraguai), feita em Next.js e
integrada à **API pública da Ponteguai**. O visual segue o Instagram [@casadelraro](https://www.instagram.com/casadelraro/):
mármore claro, dourado metálico, tipografia serifada e o ornamento de diamante dos posts.

Domínio previsto: **casadelraro.com.br**.

## O que tem

| Rota | Página |
|---|---|
| `/` | Faixa de avisos (troca sozinha, com pausa), carrossel de destaques (primeiro os banners de `src/lib/banners.ts`, depois os primeiros produtos da loja na ordem escolhida no painel, só os que têm foto; sem nada disso, o hero de texto), diferenciais, "Em destaque" (linha de produtos com os seguintes), carrossel de marcas, atacado no WhatsApp, "A Casa", contatos |
| `/perfumes` | Catálogo completo com busca (`?q=`, mantida na URL) e paginação de 24 em 24 |
| `/marcas` | Todas as marcas |
| `/marcas/[marca]` | Perfumes de uma marca (estática, com título e descrição próprios para SEO) |
| `/produto/[id]` | Detalhe do perfume (SEO + JSON-LD gerados no servidor, com cache de 30 s) |
| `/carrinho` | Carrinho com preço calculado pelo servidor (`quote`) e checkout (entrega ou retirada) |
| `/pedido` | Abre o último pedido feito neste dispositivo |
| `/pedido/[token]` | Acompanhamento: status, pagamento, reembolso, envios com rastreio e histórico |

A integração segue o guia do MCP da Ponteguai (`mcp.ponteguai.com.br`):

- [storefront.ts](src/lib/storefront.ts) é o client gerado pelo `get_client_snippet`, completado com os campos do guia
  (`refund`, `trackingUrl`, `events`).
- **Preço:** os valores ficam em centavos e sempre vêm do servidor. O navegador só envia produto e quantidade.
- **Checkout:** cada tentativa usa uma `Idempotency-Key` própria. A chave só é reaproveitada em falha de rede, 429 ou
  5xx. Erros de validação aparecem no campo correspondente.
- **Pedido:** o token é salvo no `localStorage` antes do redirecionamento para o pagamento. O `Referrer-Policy` fica em
  `same-origin`, para o token nunca vazar para outros sites.
- **Produtos indisponíveis:** quando o quote responde 400, os itens que não existem mais são removidos do carrinho e o
  comprador recebe um aviso.
- **Modo de teste:** quando `testMode` está ativo, um aviso aparece no site, no checkout e no pedido.
- **Loja sem pagamento online:** quando a API informa `onlinePayments: false` (loja sem gateway), o botão vira "Fazer
  pedido", não há redirecionamento nem link de pagamento, e o pedido aparece como "Em verificação": a loja entra em
  contato para combinar o pagamento. Com gateway, segue o fluxo "Pagar". APIs anteriores à 0.3.0 não mandam o campo e
  o site mantém o fluxo online.
- **Atacado:** a API só expõe o preço de varejo, então o atacado é atendido pelo WhatsApp.

### Banners da home

Os banners ficam no repositório (a Ponteguai ainda não guarda banner por loja): as imagens em `public/banners` e a lista
em `src/lib/banners.ts`. Para trocar, substitua os arquivos e ajuste a lista; nenhum outro código muda.

- Cada banner tem duas imagens: `desktopSrc` (cerca de 1920 px de largura, de 768 px para cima) e `mobileSrc` (900 x 1125,
  abaixo de 768 px; o texto fica na parte de baixo).
- **Imagem com texto desenhado pela página:** informe `title` (e `text`, `ctaLabel`, `tone`, `position`). Deixe livre o lado
  oposto ao do `position` para o texto não cobrir o produto.
- **Imagem que já traz o texto (arte da campanha):** não informe `title`; o banner inteiro vira link e `alt` deve dizer o
  que a imagem diz.
- Os banners vêm antes dos produtos no carrossel (máximo de 6 slides; sobram pelo menos 2 para produtos).
- As três imagens atuais são fotos de licença livre (Unsplash), só de teste.

## Rodar

```bash
pnpm install
cp .env.example .env.local
pnpm dev            # http://localhost:3000
```

| Variável | Padrão |
|---|---|
| `NEXT_PUBLIC_PONTEGUAI_API_URL` | `https://api.ponteguai.com.br` |
| `NEXT_PUBLIC_STORE_SLUG` | `casadelraro` (slug da loja na Ponteguai) |
| `NEXT_PUBLIC_SITE_URL` | `https://casadelraro.com.br` |

`pnpm test`, `pnpm typecheck`, `pnpm lint` e `pnpm build` validam o projeto (o CI do GitHub roda os mesmos comandos).

## Branches e releases

Trabalhe em `dev`; `main` recebe as versões. Para cada mudança visível, adicione uma entrada em
[CHANGELOG.md](CHANGELOG.md) e aumente `version` no `package.json` para o mesmo número
(`node scripts/check-release.mjs` confere). Um push em `dev` que mexe no changelog abre ou atualiza o PR `dev → main`; o
merge cria a tag `vX.Y.Z` e a release no GitHub.

## Publicar (casadelraro.com.br)

1. Crie a loja com o slug `casadelraro` no painel da Ponteguai e cadastre os produtos com fotos.
2. Faça o deploy (por exemplo, na Vercel) com as variáveis acima.
3. Aponte o DNS de `casadelraro.com.br` para a hospedagem.
4. **CORS:** a API só aceita chamadas do navegador vindas de domínios autorizados para a loja. No painel da Ponteguai,
   em Configurações da loja, adicione `https://casadelraro.com.br` como domínio próprio ou origem permitida. Faça o mesmo
   com a URL de preview (`*.vercel.app`) enquanto ela estiver em uso. Sem isso o catálogo não carrega, e nenhuma mudança
   no código resolve. `localhost` já é liberado para desenvolvimento.

Os dados da marca (WhatsApp, Instagram, textos; ainda não há endereço físico) ficam em [brand.ts](src/lib/brand.ts). As **marcas vêm da API**
(facetas, atualizadas a cada 5 minutos): `BRANDS` é só a lista curada, que define a ordem e o estilo tipográfico das
marcas conhecidas. Uma marca nova cadastrada no painel aparece sozinha no carrossel, em `/marcas` e ganha a página
`/marcas/<slug>`; uma marca curada sem produtos fica oculta.

### Marcas e tags (painel da Ponteguai)

Cadastre a **marca** e as **tags** (por exemplo `masculino`, `feminino`, `amadeirado`, `arabe`) de cada produto no
painel. O site usa:

- a marca para o carrossel, `/marcas`, as páginas `/marcas/<marca>` (o nome é casado ignorando acentos e maiúsculas, e
  "Paco Rabanne" atende a página "Rabanne") e o seletor de marca em `/perfumes`;
- as tags como filtros em `/perfumes` (as 12 mais usadas) e na página de cada produto.

Em uma API sem esse suporte, o site volta à lista curada e as páginas de marca buscam pelo nome do produto.
