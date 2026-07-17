export type MemberCardData = {
  churchName: string;
  logoUrl?: string | null;
  memberName: string;
  memberCode?: string | null;
  status?: string | null;
  membershipDate?: string | null;
  document?: string | null;
};

export function printMemberCard(data: MemberCardData): void {
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Carteirinha - ${escapeHtml(data.memberName)}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #1e1b4b; }
    .card {
      width: 340px; border: 2px solid #4c1d95; border-radius: 16px; padding: 16px;
      background: linear-gradient(135deg, #f5f3ff, #fff);
    }
    .header { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
    .logo { width: 48px; height: 48px; object-fit: contain; border-radius: 8px; }
    .church { font-size: 14px; font-weight: 700; color: #4c1d95; }
    .title { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: .04em; }
    .name { font-size: 20px; font-weight: 700; margin: 8px 0 4px; }
    .meta { font-size: 13px; color: #374151; line-height: 1.5; }
    .footer { margin-top: 16px; font-size: 11px; color: #6b7280; border-top: 1px dashed #c4b5fd; padding-top: 8px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      ${data.logoUrl ? `<img class="logo" src="${escapeAttr(data.logoUrl)}" alt="Logo" />` : ""}
      <div>
        <div class="title">Carteirinha de membro</div>
        <div class="church">${escapeHtml(data.churchName)}</div>
      </div>
    </div>
    <div class="name">${escapeHtml(data.memberName)}</div>
    <div class="meta">
      ${data.memberCode ? `<div><strong>Código:</strong> ${escapeHtml(data.memberCode)}</div>` : ""}
      ${data.status ? `<div><strong>Status:</strong> ${escapeHtml(data.status)}</div>` : ""}
      ${data.membershipDate ? `<div><strong>Membro desde:</strong> ${escapeHtml(data.membershipDate)}</div>` : ""}
      ${data.document ? `<div><strong>Documento:</strong> ${escapeHtml(data.document)}</div>` : ""}
    </div>
    <div class="footer">Igreja Pro — documento interno</div>
  </div>
  <script>window.onload=()=>{window.print();};</script>
</body>
</html>`;
  const win = window.open(
    "",
    "_blank",
    "noopener,noreferrer,width=480,height=640"
  );
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export function printCertificate(data: {
  churchName: string;
  logoUrl?: string | null;
  memberName: string;
  title: string;
  body: string;
  dateLabel?: string | null;
}): void {
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(data.title)} - ${escapeHtml(data.memberName)}</title>
  <style>
    body { font-family: Georgia, serif; margin: 0; padding: 40px; color: #1e1b4b; }
    .sheet {
      max-width: 720px; margin: 0 auto; border: 8px double #4c1d95; padding: 40px;
      background: #fffdf8; text-align: center;
    }
    .logo { width: 72px; height: 72px; object-fit: contain; margin-bottom: 12px; }
    .church { font-size: 18px; font-weight: 700; color: #4c1d95; letter-spacing: .04em; }
    h1 { font-size: 28px; margin: 24px 0 12px; color: #4c1d95; }
    .name { font-size: 26px; font-weight: 700; margin: 16px 0; }
    .body { font-size: 16px; line-height: 1.7; max-width: 540px; margin: 0 auto 24px; }
    .date { margin-top: 28px; font-size: 14px; color: #4b5563; }
    .sign { margin-top: 48px; display: flex; justify-content: space-around; }
    .line { width: 180px; border-top: 1px solid #6b7280; padding-top: 8px; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="sheet">
    ${data.logoUrl ? `<img class="logo" src="${escapeAttr(data.logoUrl)}" alt="Logo" />` : ""}
    <div class="church">${escapeHtml(data.churchName)}</div>
    <h1>${escapeHtml(data.title)}</h1>
    <div class="body">Certificamos que</div>
    <div class="name">${escapeHtml(data.memberName)}</div>
    <div class="body">${escapeHtml(data.body)}</div>
    ${data.dateLabel ? `<div class="date">${escapeHtml(data.dateLabel)}</div>` : ""}
    <div class="sign">
      <div class="line">Secretaria</div>
      <div class="line">Pastor(a)</div>
    </div>
  </div>
  <script>window.onload=()=>{window.print();};</script>
</body>
</html>`;
  const win = window.open(
    "",
    "_blank",
    "noopener,noreferrer,width=900,height=700"
  );
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}

function escapeHtml(value: string): string {
  return value
    .split("&")
    .join("&amp;")
    .split("<")
    .join("&lt;")
    .split(">")
    .join("&gt;")
    .split('"')
    .join("&quot;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).split("'").join("&#39;");
}
