# Nutrição Inteligente — Plano 20 Dias (PWA Offline-First)

Aplicativo web progressivo (**PWA**) **100% offline-first** desenvolvido em **HTML, CSS e JavaScript puro (zero dependências)**, estruturado como um **modelo educativo de planejamento alimentar de 20 dias e controle de hábitos**, com foco em regularidade, baixo custo, saciedade e redução de impulsos alimentares.

🔗 **Demo online:** [https://rogerinhoam.github.io/nutricao-inteligente/](https://rogerinhoam.github.io/nutricao-inteligente/)

> **Aviso educativo:** o conteúdo deste projeto tem caráter exclusivamente demonstrativo e educativo (com referências públicas do Ministério da Saúde, OMS e Tabela TACO/UNICAMP) e não substitui acompanhamento médico, nutricional ou psicológico.

## 📸 Prévia

![Prévia da interface](./docs/preview.png)

---

## Principais funcionalidades

- **Cronograma dinâmico adaptado ao despertar:** recalcula automaticamente os 8 blocos do dia a partir do horário de acordar, destacando o cartão **"Agora / Próximo"** em tempo real e acompanhando os **5 pilares diários** com estimativa informativa de calorias e macronutrientes.
- **Reset diário por "dia lógico":** a virada de dia ocorre 2 horas antes do horário de acordar (ou à meia-noite para horários antes das `02:00`), evitando perda de marcações após a meia-noite e preservando histórico, gatilhos e lista de compras.
- **Doce Inteligente:** catálogo de receitas econômicas e rápidas com filtros interativos (*Sem fogão*, *Até 5 min*, *Mais baratos*) e gaveta de preparo detalhado.
- **Kit SOS de controle emocional e hábitos:**
  - *Teste Rápido da Fome* (fluxo de decisão em 3 etapas).
  - *Respiração Guiada 4-6* (2 minutos com orbe animada e áudio sintetizado via Web Audio API).
  - *Regra da Pausa (10 minutos)* baseada em timestamp real (`Date.now()`), sobrevivendo a fechamento/bloqueio de tela, com suporte a **Screen Wake Lock API**.
  - *Protocolo noturno* e *Registro de gatilhos* com análise automática dos padrões mais frequentes.
- **Compras & Cozinha Econômica:** lista adaptável entre modos *Semana apertada* e *Semana com folga*, progresso do carrinho, substituições rápidas, guia de preparo em lotes (*Panela Única*) e compartilhamento via **Web Share API** (com fallback para área de transferência).
- **Plano de 20 dias e Check-in diário:** calendário visual de progresso, métricas médias de regularidade/controle e registro histórico local.
- **Portabilidade, Backup e Impressão:** exportação e restauração completa dos dados em **JSON**, tema claro/escuro automático (`prefers-color-scheme`) e folha de estilos dedicada `@media print` para impressão ou salvamento em PDF.
- **PWA instalável e offline:** funcionamento sem internet via `Service Worker` (`sw.js`) e `manifest.webmanifest`, instalável em Windows/macOS/Linux (Chrome/Edge), Android e iOS.

---

## Stack utilizada

- **HTML5 semântico** (acessibilidade com `aria-live`, `aria-pressed`, `role="dialog"` / `alertdialog` e suporte a `safe-area` via `viewport-fit=cover`).
- **CSS3 moderno** (*Custom Properties*, Grid/Flexbox, `color-mix()`, `prefers-color-scheme`, `prefers-reduced-motion`, `@media print`).
- **JavaScript Vanilla (ES6+)** (IIFE modular, delegação única de eventos, persistência com migração de schema em `localStorage`, **Web Audio API**, **Screen Wake Lock API**, **Web Share API**).
- **PWA** (`manifest.webmanifest` + `Service Worker` com estratégia *stale-while-revalidate* e atualização controlada por mensagem).

---

## Como rodar localmente (Windows, macOS e Linux)

O aplicativo não precisa de compilação, Node/npm obrigatório ou dependências externas. Porém, navegadores exigem **`http://localhost`** (ou `https://`) para ativar o **Service Worker** e os recursos de **PWA** (abrir via `file://` funciona para visualização básica, mas desabilita o cache offline).

### Opção 1 — Python (multiplataforma)

Na pasta `nutricao-inteligente`, execute:

```bash
# Windows (PowerShell / CMD) ou Linux/macOS:
python -m http.server 8080
```

*(Em alguns ambientes Linux/macOS, utilize `python3 -m http.server 8080`.)*

Depois acesse no navegador: `http://localhost:8080`

### Opção 2 — Node.js

```bash
npx --yes serve . -l 8080
```

Depois acesse: `http://localhost:8080`

### Opção 3 — VS Code

Instale a extensão **Live Server**, abra `index.html` e clique em **Go Live**.

---

## Estrutura de arquivos

```text
nutricao-inteligente/
├── index.html            # Estrutura semântica das 5 abas, gaveta e diálogos
├── styles.css            # Design system responsivo, tema claro/escuro e @media print
├── data.js               # Base de dados educativa (receitas, blocos, compras e SOS)
├── app.js                # Lógica de estado, timers, renderização e ciclo de vida do SW
├── sw.js                 # Service Worker offline-first com controle de atualização
├── manifest.webmanifest  # Metadados PWA e ícones instaláveis
├── icons/                # Ícones SVG e PNG (192, 512, maskable e apple-touch-icon)
├── .nojekyll             # Desativa processamento Jekyll no GitHub Pages
├── .gitignore            # Arquivos ignorados no controle de versão
├── LICENSE               # Licença MIT
└── README.md             # Documentação do projeto
```

---

## Aprendizados / Decisões técnicas

- **Zero dependências externas e zero etapa de build:** garante carregamento instantâneo, manutenção simples e previsibilidade total no modo offline, ideal para uso cotidiano em conexões instáveis.
- **Separação entre dados (`data.js`) e motor de interface (`app.js`):** permite evoluir ou adaptar o conteúdo educativo (receitas, listas, blocos) sem tocar na lógica de estado ou na camada de persistência.
- **Prevenção de *split-brain* no Service Worker:** em vez de chamar `self.skipWaiting()` automaticamente no evento `install` (o que poderia misturar cache novo com scripts antigos já carregados na aba), o `sw.js` aguarda confirmação via `postMessage({ type: 'SKIP_WAITING' })`. Quando o usuário aciona **"Atualizar"** no toast, o novo SW assume e o evento `controllerchange` recarrega a página de forma atômica. Além disso, `cache.match(request, { ignoreSearch: true })` evita falhas de cache por query strings (ex.: parâmetros de compartilhamento/UTM).
- **Timers baseados em relógio real (`Date.now()`):** em vez de confiar em `setInterval` decrementais — que congelam quando o sistema operacional suspende a aba ou bloqueia a tela — o timer persiste `endAt` no estado local e recalcula o tempo restante ao retornar (`visibilitychange`), evitando também notificações tardias caso a pausa tenha expirado há mais de 2 minutos com o app fechado.
- **Resiliência de persistência e validação de schema:** `normalize()` sanitiza dados carregados de versões antigas (`LEGACY_KEY`) e de arquivos importados via backup JSON, impedindo que dados corrompidos ou receitas inexistentes quebrem a renderização.

---

## Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais informações.
