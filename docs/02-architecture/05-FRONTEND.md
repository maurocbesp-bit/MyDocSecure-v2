# Frontend — MyDocSecure

## Tecnologia

- **Next.js 15+** com App Router
- **React Server Components** por padrão
- **TypeScript** em strict mode
- **Tailwind CSS**
- **shadcn/ui** ou componentes próprios

## Estrutura de Pastas

```
apps/web/src/
├── app/
│   ├── (admin)/             # Rotas administrativas
│   │   ├── dashboard/
│   │   ├── cases/
│   │   ├── clients/
│   │   ├── templates/
│   │   ├── team/
│   │   ├── documents/
│   │   ├── audit/
│   │   └── settings/
│   ├── (portal)/            # Portal do cliente
│   │   └── p/
│   │       └── [token]/
│   └── page.tsx             # Landing page
├── components/
│   ├── ui/                  # Componentes de baixo nível
│   └── features/            # Componentes de domínio
├── hooks/
├── lib/
└── styles/
```

## Padrões

- **Server Components** por padrão.
- **Client Components** apenas quando necessário (interatividade, hooks do browser).
- **Server Actions** para mutações simples.
- **React Query/SWR** para dados dinâmicos no cliente.

## Design System — MDL

**MyDocSecure Design Language (MDL)** baseado em cinco princípios:

1. **Calm Before Complexity** — mostrar apenas o necessário.
2. **One Primary Action** — uma ação principal clara por tela.
3. **Progress Over Navigation** — guiar passo a passo.
4. **Trust is Visible** — segurança percebida visualmente.
5. **Whitespace Creates Confidence** — espaço em branco transmite ordem.

## Calm Enterprise

Inspirações visuais:

- Stripe Dashboard
- Linear
- Notion
- Dropbox
- Apple Business
- Revolut Business
- Vercel Dashboard

Características:

- Layouts limpos
- Espaçamento generoso
- Sombras suaves
- Cantos arredondados (12–16px)
- Tipografia moderna
- Cores sutis

## Paleta de Cores

| Uso | Cor |
|-----|-----|
| Primary | Deep Blue |
| Secondary | Slate Gray |
| Accent | Emerald Green |
| Background | Very Light Gray |
| Cards | White |
| Warning | Soft Amber |
| Error | Muted Red |
| Success | Soft Green |

## Responsivo

- **Mobile First** — mais de 70% dos clientes usarão celular.
- Telas: mobile, tablet, laptop, desktop.
- Touch targets grandes.
- Upload direto da câmera do celular.

## Acessibilidade

- Navegação por teclado.
- Screen reader friendly.
- Contraste adequado.
- Formulários acessíveis.
