/**
 * Captura screenshots do Petshop Pro no browser com mock do IPC Tauri.
 * Uso: node scripts/capture-ml-screenshots.mjs
 * Requer: vite em http://localhost:1420 e playwright instalado.
 */
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "docs/screenshots-ml");
const OUT_ML = join(OUT, "ml");
const BASE = process.env.PETSHOP_URL || "http://localhost:1420";

const now = Date.now();

const demo = {
  team: {
    id: 1,
    name: "Pet Feliz Centro",
    notes: "Unidade principal",
    labelCompanyInfo: "Pet Feliz\nCNPJ 12.345.678/0001-90\n(11) 99999-0000",
    labelLogoUrl: null,
    itemCustomFieldSchema: null,
    createdAt: now - 86400000 * 30,
    updatedAt: now,
    itemCount: 24,
    transactionCount: 58,
    canDeleteTeam: true,
  },
  clients: [
    {
      id: 1,
      teamId: 1,
      name: "Ana Souza",
      phone: "(11) 98888-1111",
      email: "ana@email.com",
      document: "123.456.789-00",
      notes: null,
      createdAt: now,
      updatedAt: now,
      petCount: 2,
    },
    {
      id: 2,
      teamId: 1,
      name: "Bruno Lima",
      phone: "(11) 97777-2222",
      email: "bruno@email.com",
      document: null,
      notes: null,
      createdAt: now,
      updatedAt: now,
      petCount: 1,
    },
    {
      id: 3,
      teamId: 1,
      name: "Carla Mendes",
      phone: "(11) 96666-3333",
      email: null,
      document: null,
      notes: "Cliente VIP",
      createdAt: now,
      updatedAt: now,
      petCount: 1,
    },
  ],
  pets: [
    {
      id: 1,
      teamId: 1,
      clientId: 1,
      name: "Thor",
      species: "Cão",
      breed: "Golden Retriever",
      sex: "M",
      birthDate: "2021-05-10",
      weight: 28.5,
      microchip: "985112004567890",
      color: "Dourado",
      notes: null,
      createdAt: now,
      updatedAt: now,
      clientName: "Ana Souza",
    },
    {
      id: 2,
      teamId: 1,
      clientId: 1,
      name: "Mel",
      species: "Gato",
      breed: "SRD",
      sex: "F",
      birthDate: "2022-01-20",
      weight: 4.2,
      microchip: null,
      color: "Rajada",
      notes: null,
      createdAt: now,
      updatedAt: now,
      clientName: "Ana Souza",
    },
    {
      id: 3,
      teamId: 1,
      clientId: 2,
      name: "Bob",
      species: "Cão",
      breed: "Bulldog",
      sex: "M",
      birthDate: null,
      weight: 18,
      microchip: null,
      color: "Branco",
      notes: null,
      createdAt: now,
      updatedAt: now,
      clientName: "Bruno Lima",
    },
  ],
  staff: [
    {
      id: 1,
      teamId: 1,
      name: "Juliana Costa",
      role: "attendant",
      phone: "(11) 90000-1111",
      commissionPercent: 10,
      active: true,
      notes: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      teamId: 1,
      name: "Dr. Pedro Alves",
      role: "vet",
      phone: "(11) 90000-2222",
      commissionPercent: 15,
      active: true,
      notes: null,
      createdAt: now,
      updatedAt: now,
    },
  ],
  services: [
    {
      id: 1,
      teamId: 1,
      name: "Banho completo",
      description: "Shampoo e secagem",
      price: 80,
      estimatedMinutes: 60,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      teamId: 1,
      name: "Tosa higiênica",
      description: null,
      price: 55,
      estimatedMinutes: 40,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      teamId: 1,
      name: "Consulta veterinária",
      description: "Avaliação clínica",
      price: 150,
      estimatedMinutes: 30,
      createdAt: now,
      updatedAt: now,
    },
  ],
  items: [
    {
      id: 1,
      name: "Ração Premium 15kg",
      sku: "RAC-15",
      barcode: "7891000100011",
      cost: 95,
      price: 149.9,
      itemType: "produto",
      brand: "PetNutri",
      photoData: null,
      initialQuantity: 20,
      currentStock: 14,
      minimumStock: 5,
      customFields: null,
      teamId: 1,
      locationId: 1,
      locationName: "Estoque principal",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      name: "Shampoo neutro 500ml",
      sku: "SHA-500",
      barcode: null,
      cost: 12,
      price: 29.9,
      itemType: "produto",
      brand: "PetClean",
      photoData: null,
      initialQuantity: 30,
      currentStock: 22,
      minimumStock: 8,
      customFields: null,
      teamId: 1,
      locationId: 1,
      locationName: "Estoque principal",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      name: "Antipulgas cães M",
      sku: "ANT-M",
      barcode: null,
      cost: 35,
      price: 69.9,
      itemType: "medicamento",
      brand: "VetCare",
      photoData: null,
      initialQuantity: 15,
      currentStock: 3,
      minimumStock: 5,
      customFields: null,
      teamId: 1,
      locationId: 1,
      locationName: "Estoque principal",
      createdAt: now,
      updatedAt: now,
    },
  ],
  locations: [
    {
      id: 1,
      name: "Estoque principal",
      description: "Sala de produtos",
      teamId: 1,
      createdAt: now,
      updatedAt: now,
    },
  ],
  appointments: [
    {
      id: 1,
      teamId: 1,
      clientId: 1,
      petId: 1,
      staffId: 1,
      serviceId: 1,
      title: "Banho e tosa - Thor",
      startsAt: now + 3600_000,
      endsAt: now + 7200_000,
      status: "scheduled",
      notes: "Cliente prefere manhã",
      attendanceId: null,
      createdAt: now,
      updatedAt: now,
      clientName: "Ana Souza",
      petName: "Thor",
      staffName: "Juliana Costa",
      serviceName: "Banho completo",
    },
    {
      id: 2,
      teamId: 1,
      clientId: 2,
      petId: 3,
      staffId: 2,
      serviceId: 3,
      title: "Consulta - Bob",
      startsAt: now + 10800_000,
      endsAt: now + 12600_000,
      status: "confirmed",
      notes: null,
      attendanceId: null,
      createdAt: now,
      updatedAt: now,
      clientName: "Bruno Lima",
      petName: "Bob",
      staffName: "Dr. Pedro Alves",
      serviceName: "Consulta veterinária",
    },
  ],
  orders: [
    {
      id: 12,
      teamId: 1,
      clientId: 1,
      petId: 1,
      attendantId: 1,
      vetId: null,
      status: "in_progress",
      paymentStatus: "pending",
      weight: 28.5,
      complaint: "Banho completo e unhas",
      diagnosis: "Pelagem com nós leves",
      notes: null,
      discount: 10,
      laborTotal: 135,
      partsTotal: 29.9,
      total: 154.9,
      stockDebited: false,
      openedAt: now - 3600_000,
      closedAt: null,
      createdAt: now - 3600_000,
      updatedAt: now,
      clientName: "Ana Souza",
      petName: "Thor",
      petLabel: "Thor · Cão · Golden Retriever",
      attendantName: "Juliana Costa",
      vetName: null,
      items: [
        {
          id: 1,
          serviceOrderId: 12,
          kind: "service",
          refId: 1,
          description: "Banho completo",
          quantity: 1,
          unitPrice: 80,
          lineTotal: 80,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 2,
          serviceOrderId: 12,
          kind: "service",
          refId: 2,
          description: "Tosa higiênica",
          quantity: 1,
          unitPrice: 55,
          lineTotal: 55,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 3,
          serviceOrderId: 12,
          kind: "part",
          refId: 2,
          description: "Shampoo neutro 500ml",
          quantity: 1,
          unitPrice: 29.9,
          lineTotal: 29.9,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: 11,
      teamId: 1,
      clientId: 3,
      petId: null,
      attendantId: 1,
      vetId: null,
      status: "closed",
      paymentStatus: "paid",
      weight: null,
      complaint: "Venda de ração",
      diagnosis: null,
      notes: null,
      discount: 0,
      laborTotal: 0,
      partsTotal: 149.9,
      total: 149.9,
      stockDebited: true,
      openedAt: now - 86400000,
      closedAt: now - 86000000,
      createdAt: now - 86400000,
      updatedAt: now - 86000000,
      clientName: "Carla Mendes",
      petName: null,
      petLabel: null,
      attendantName: "Juliana Costa",
      vetName: null,
      items: [],
    },
  ],
  suppliers: [
    {
      id: 1,
      teamId: 1,
      name: "Distribuidora Pet Brasil",
      phone: "(11) 3333-4444",
      email: "compras@petbrasil.com",
      document: "11.222.333/0001-44",
      notes: null,
      createdAt: now,
      updatedAt: now,
    },
  ],
  purchases: [
    {
      id: 1,
      teamId: 1,
      supplierId: 1,
      status: "ordered",
      notes: "Reposição semanal",
      total: 475,
      orderedAt: now - 86400000,
      receivedAt: null,
      createdAt: now - 86400000,
      updatedAt: now,
      supplierName: "Distribuidora Pet Brasil",
      items: [
        {
          id: 1,
          purchaseOrderId: 1,
          itemId: 1,
          description: "Ração Premium 15kg",
          quantity: 5,
          unitCost: 95,
          lineTotal: 475,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ],
  stats: {
    totalItems: 24,
    totalLocations: 1,
    totalTransactions: 58,
    totalStockValue: 4280.5,
    lowStockItems: 1,
    outOfStockItems: 0,
    transactionsByType: {
      stock_in: 20,
      stock_out: 30,
      adjust: 5,
      move: 3,
    },
    recentTransactions: [],
    topItemsByValue: [],
    stockByLocation: [
      {
        locationId: 1,
        locationName: "Estoque principal",
        itemCount: 24,
        totalStock: 120,
        totalValue: 4280.5,
      },
    ],
    transactionsByDate: [],
  },
};

function ok(data) {
  return { ok: true, data };
}

function handleInvoke(cmd, args = {}) {
  switch (cmd) {
    case "init_database":
      return null;
    case "list_teams":
      return ok({ teams: [demo.team] });
    case "get_team":
      return ok({ team: demo.team });
    case "list_team_clients":
      return ok({ clients: demo.clients });
    case "list_team_pets":
      return ok({ pets: demo.pets });
    case "list_team_staff":
      return ok({ staff: demo.staff });
    case "list_team_workshop_services":
      return ok({ services: demo.services });
    case "list_team_items":
      return ok({ items: demo.items });
    case "list_team_locations":
      return ok({ locations: demo.locations });
    case "list_team_appointments":
      return ok({ appointments: demo.appointments });
    case "list_team_service_orders":
      return ok({
        serviceOrders: demo.orders.map(({ items, ...rest }) => rest),
      });
    case "get_team_service_order":
      return ok({
        serviceOrder:
          demo.orders.find((o) => o.id === Number(args?.orderId)) ||
          demo.orders[0],
      });
    case "list_team_suppliers":
      return ok({ suppliers: demo.suppliers });
    case "list_team_purchase_orders":
      return ok({
        purchaseOrders: demo.purchases.map(({ items, ...rest }) => rest),
      });
    case "get_team_purchase_order":
      return ok({ purchaseOrder: demo.purchases[0] });
    case "list_team_transactions":
      return ok({ transactions: [] });
    case "get_team_report_stats":
      return ok({ stats: demo.stats });
    default:
      console.warn("unhandled invoke:", cmd, args);
      return ok({});
  }
}

async function shot(page, name) {
  const png = join(OUT, `${name}.png`);
  await page.screenshot({ path: png, fullPage: false });
  console.log("saved", png);
  return png;
}

function toJpeg(pngPath, jpgPath) {
  try {
    execFileSync("sips", [
      "-s",
      "format",
      "jpeg",
      "-s",
      "formatOptions",
      "82",
      pngPath,
      "--out",
      jpgPath,
    ]);
    console.log("jpeg", jpgPath);
  } catch {
    console.warn("sips failed for", pngPath);
  }
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(OUT_ML, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "pt-BR",
  });
  const page = await context.newPage();

  await page.addInitScript(() => {
    window.__TAURI_INTERNALS__ = window.__TAURI_INTERNALS__ || {};
    window.__TAURI_INTERNALS__.transformCallback = (callback, once) => {
      const id = Math.floor(Math.random() * 1000000);
      window[`_${id}`] = (result) => {
        if (once) Reflect.deleteProperty(window, `_${id}`);
        return callback?.(result);
      };
      return id;
    };
    window.__TAURI_INTERNALS__.invoke = async (cmd, args) => {
      const handler = window.__PETSHOP_MOCK_INVOKE__;
      if (!handler) throw new Error("Mock invoke not ready: " + cmd);
      return handler(cmd, args || {});
    };
    window.__TAURI_INTERNALS__.metadata = {
      currentWindow: { label: "main" },
      currentWebview: { label: "main" },
    };
  });

  await page.exposeFunction("__petshopMockBridge", (cmd, args) =>
    handleInvoke(cmd, args)
  );
  await page.addInitScript(() => {
    window.__PETSHOP_MOCK_INVOKE__ = (cmd, args) =>
      window.__petshopMockBridge(cmd, args);
  });

  // Prefer PT language from first paint
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  // Click PT if needed
  const pt = page.getByRole("button", { name: "PT" });
  if (await pt.count()) await pt.first().click();
  await page.waitForTimeout(400);

  await shot(page, "01-home-lojas");

  await page.goto(BASE + "/teams/1/service-orders", {
    waitUntil: "networkidle",
  });
  await page.waitForTimeout(700);
  await shot(page, "02-atendimentos");

  await page.goto(BASE + "/teams/1/appointments", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "03-agenda");

  await page.goto(BASE + "/teams/1/clients", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "04-clientes");

  await page.goto(BASE + "/teams/1/pets", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "05-animais");

  await page.goto(BASE + "/teams/1/items", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "06-produtos");

  await page.goto(BASE + "/teams/1/workshop-services", {
    waitUntil: "networkidle",
  });
  await page.waitForTimeout(700);
  await shot(page, "07-servicos");

  await page.goto(BASE + "/teams/1/service-orders/12", {
    waitUntil: "networkidle",
  });
  await page.waitForTimeout(900);
  await shot(page, "08-detalhe-atendimento");

  await page.goto(BASE + "/teams/1/staff", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "09-equipe");

  await page.goto(BASE + "/teams/1/purchases", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await shot(page, "10-compras");

  const map = [
    ["01-home-lojas", "01-home-lojas"],
    ["02-atendimentos", "02-atendimentos"],
    ["03-agenda", "03-agenda"],
    ["04-clientes", "04-clientes"],
    ["05-animais", "05-animais"],
    ["06-produtos", "06-produtos"],
    ["07-servicos", "07-servicos"],
    ["08-detalhe-atendimento", "08-detalhe-atendimento"],
    ["09-equipe", "09-equipe"],
    ["10-compras", "10-compras"],
  ];
  for (const [base] of map) {
    toJpeg(join(OUT, `${base}.png`), join(OUT_ML, `${base}.jpg`));
  }

  await writeFile(
    join(OUT, "README.md"),
    `# Screenshots — Mercado Livre (Petshop Pro)

Capturas com dados de demonstração (mock) para o anúncio.

## Usar no anúncio (JPEG otimizado)

Pasta \`ml/\`:

| Arquivo | Tela |
| --- | --- |
| \`01-home-lojas.jpg\` | Seleção de lojas |
| \`02-atendimentos.jpg\` | Lista de atendimentos |
| \`03-agenda.jpg\` | Agenda |
| \`04-clientes.jpg\` | Clientes |
| \`05-animais.jpg\` | Animais |
| \`06-produtos.jpg\` | Produtos / estoque |
| \`07-servicos.jpg\` | Serviços |
| \`08-detalhe-atendimento.jpg\` | Detalhe do atendimento |
| \`09-equipe.jpg\` | Equipe |
| \`10-compras.jpg\` | Compras |

PNG em resolução cheia na pasta pai.

Gerar de novo:

\`\`\`bash
npm run dev   # em outro terminal
node scripts/capture-ml-screenshots.mjs
\`\`\`
`,
    "utf8"
  );

  await browser.close();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
