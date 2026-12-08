# INVOICE FREE DEL OBRERO

**Invoices in your language. Hecho por un obrero.**
Hecho gratis por Roofs by Hopkins, para el emprendedor.

## 👉 [ABRIR LA APP / OPEN THE APP](https://freeinvoicedelobrero-ctrl.github.io/invoice-free-del-obrero/)

https://freeinvoicedelobrero-ctrl.github.io/invoice-free-del-obrero/

### 🧡 Apoya el proyecto / Support the project
Donaciones privadas / Private donations:

**Monero (XMR)**
`89KaatfVCdiSnuoh7cKFPWYSVLzR8TfKjhs4Z6jfhCsGJzaQA2u3RDXNgwxc4W9CqG3bV5g67PAsRVkxHebWA6fxLkWiWw5`

**Pirate Chain (ARRR)**
`pirate1hre8h85r46na4cwzgdaulxpek0x4l2s3q8mxku766y9lj94k575lgvfkkp3r5e94t5vew4xnyx7`

Free, open-source invoicing app for roofers, siding, gutter crews and every trade.
English / Español. Works on any phone, installs to the home screen, and works offline.

## Features / Funciones
- Invoices and estimates (convert estimate → invoice in one tap), numbering you choose
- Clients with **Choose from contacts** (Android Chrome) or **.vcf import** (iPhone and others)
- **Job site address per project**, with "Open in Maps"
- **All invoices per client**: totals, filters, group by job
- Invoice list with **Unpaid / Paid** tabs, sorting, due-day counter, status badges and running total
- Record full or partial payments (check, Zelle, cash, crypto, …) — balances update automatically
- **Up to 9 job photos** per invoice (location data removed), added to the PDF
- **My wallet / Mi cartera**: Bitcoin, Lightning, Monero (one subaddress per invoice), Ethereum, USDC/USDT (pick the network), Litecoin, Solana, custom coins, Zelle, Cash App, Venmo, PayPal — QR codes on the invoice and PDF. **Non-custodial**: the app never holds money or keys.
- PDF download and share, CSV import from Invoice2go, CSV export, full JSON backup/restore
- Jobs & balances, reports by month and by client

## Create invoices from any app or AI assistant / Crear facturas desde cualquier app o asistente de IA

Any app, website or AI assistant (Claude, ChatGPT and others) can start an invoice or estimate with a simple link.
The worker always sees what the link wants, taps **Open draft**, reviews it and presses **Save**. Nothing goes through a server.

Cualquier app, página o asistente de IA puede empezar una factura con un link. El trabajador ve lo que trae el link,
toca **Abrir borrador**, lo revisa y le da **Guardar**. Nada pasa por un servidor.

```
https://freeinvoicedelobrero-ctrl.github.io/invoice-free-del-obrero/?go=newInvoice
  &client=Lalo                 customer name (matches an existing client, or creates it)
  &contact=John               contact person, optional (messages greet them)
  &phone=6125551234            optional
  &email=lalo@example.com      optional
  &addr=934 Farm Rd            optional
  &item=Roof%20repair&qty=1&unit=job&price=450   one line: item, qty, unit, price (repeat all 4 for each line)
  &notes=Thank you             optional
  &due=15                      days until due, optional
```

Use `go=newEstimate` for an estimate. URL-encode each value (spaces as `%20`).
The short form `&item=Roof repair|1|job|450` (description|qty|unit|price) also works, but some chat apps cut the `|` symbol, so the long form is safer.

### Expenses and crew pay / Gastos y pagos de mano de obra

```
?go=newExpense
  &vendor=Menards              store or vendor
  &amount=245.50
  &cat=materials               materials | dump | fuel | tools | permits | crew | other
  &job=Smith%20roof            job name (matched to an existing job)
  &date=2026-12-07             optional
  &note=OSB%20and%20nails      optional

?go=payWorker
  &name=Hugo                   subcontractor or worker (matched, or created on Save)
  &type=worker                 sub (company or crew) | worker (one person)
  &phone=6125551234            optional
  &job=Smith%20roof
  &item=Tear-off&qty=2&unit=day&price=200   one line (repeat all 4 for each line)
  &note=...                    optional
```

**Prompt for your AI assistant / Instrucción para tu asistente de IA:**
> When I describe a job, make me a link to start the invoice in Invoice Free del Obrero, using the link format in
> https://github.com/freeinvoicedelobrero-ctrl/invoice-free-del-obrero#create-invoices-from-any-app-or-ai-assistant--crear-facturas-desde-cualquier-app-o-asistente-de-ia

## Privacy / Privacidad
No accounts, no server, no ads, no trackers. Everything is saved **only on the device**
(localStorage + IndexedDB). Use **More → Import & backup → Download full backup** regularly.
The only outside calls: Google Fonts, the cdnjs libraries, and CoinGecko for live crypto prices.

## Publish free with GitHub Pages / Publicar gratis
1. Create a public repository (for example `invoice-free-del-obrero`).
2. Upload every file in this folder: `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `icon-192.png`, `icon-512.png`, `README.md`, `LICENSE`.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save.**
4. In 1–2 minutes your app is live at `https://YOUR-GITHUB-NAME.github.io/invoice-free-del-obrero/` (replace with your GitHub name).
5. Open it in Chrome on your phone → **Install app** (or ⋮ → Add to Home screen).

When you change files, bump `VERSION` in `sw.js` so phones pick up the update.

## License
MIT — free to use, copy and improve. See `LICENSE`.
