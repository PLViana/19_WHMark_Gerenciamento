# WHMark Gerenciamento (Web Responsivo + PWA · ES Modules)

Painel do lojista leve e moderno feito em **HTML, CSS e JavaScript puro com ES Modules** (sem `node_modules` e sem etapa de build), responsivo para desktop e celular e instalável na tela inicial como **PWA**.

## Estrutura

```text
index.html                  # Entrada do app + meta tags PWA (<script type="module">)
manifest.webmanifest        # Manifesto PWA (nome, ícones, modo standalone)
sw.js                       # Service Worker para cache offline e instalação PWA
css/styles.css              # Design system moderno e layout responsivo
assets/                     # Ícones do aplicativo (SVG + PNG 192x192 e 512x512)
js/
  main.js                   # Boot do app, roteamento por hash, eventos e PWA
  state/store.js            # Estado global, rotas e seletores
  services/
    api.js                  # Camada de API (pronta para trocar mocks por fetch)
    mockData.js             # Dados iniciais mockados
  utils/
    format.js               # Formatação de moeda e escape de HTML
    toast.js                # Notificações toast
  components/
    layout.js               # Sidebar, Topbar, cabeçalho mobile e barra inferior
    modals.js               # Seletor de lojas, sheet "Mais" e confirmação de logoff
    ordersCard.js           # Tabela desktop + cards mobile de pedidos
    storeLinkWidget.js      # Link público e QR Code da vitrine
  pages/                    # Uma página por módulo (dashboard, pedidos, catalogo, agenda, financeiro, vitrine, configuracoes, login)
```

## Como executar localmente

ES Modules e Service Worker exigem HTTP/HTTPS. Suba um servidor estático na raiz do projeto:

```bash
python -m http.server 8000
```

Acesse: `http://localhost:8000`

*(Alternativa: extensão **Live Server** do VS Code.)*

## Como publicar no seu servidor em casa + Cloudflare

1. Sirva a pasta raiz diretamente com **Nginx**, **Caddy** ou **Docker** (sem build).
2. Aponte seu domínio no **Cloudflare** (via **Cloudflare Tunnel**) com HTTPS ativo.
3. No celular:
   - **Android (Chrome/Edge):** toque no banner **"Instalar WHMark"** ou no menu `⋮` → **Instalar aplicativo**.
   - **iOS (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.
