# Igreja Pro Desktop

Sistema offline de **gestão para igrejas** para Windows, macOS e Linux.

Baseado em Tauri 2 + React 19 + TypeScript + SQLite. Dados ficam no computador, sem mensalidade e sem login obrigatório.

## Funcionalidades

- Multi-igreja / congregações no mesmo PC
- Membros com status, datas e carteirinhas
- Visitantes com conversão em membro
- Ministérios / células e participantes
- Agenda e programação (cultos, reuniões, eventos)
- Financeiro: dízimos, ofertas, doações e despesas
- Patrimônio da igreja
- Certificados (membresia, batismo, dedicação)
- Aniversariantes por mês
- Relatórios e dashboard da secretaria
- Backup/exportação JSON

## Desenvolvimento

```bash
npm install
npm run tauri:dev
```

Vite: http://localhost:1420/

## Scripts

| Comando               | Descrição                                 |
| --------------------- | ----------------------------------------- |
| `npm run tauri:dev`   | App desktop em desenvolvimento            |
| `npm run tauri:build` | Build de produção                         |
| `npm test`            | Vitest + teste Rust SQLite                |
| `npm run verify`      | format + lint + typecheck + tests + build |

## Dados locais

macOS:

```
~/Library/Application Support/com.matheuspuppe.igreja-pro-desktop/igreja-pro.db
```

## Mercado Livre

Texto do anúncio em `docs/mercado-livre-descricao.html`.

## Origem

Fork do Petshop Pro Desktop (por sua vez baseado no Oficina Pro / Purple Stock Desktop), adaptado para o domínio de igrejas e paróquias.
