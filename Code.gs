// ─── SHEETS ───────────────────────────────────────────────────────────────────
const SS        = SpreadsheetApp.getActiveSpreadsheet();
const SH_USERS  = () => SS.getSheetByName("Utilizadores");
const SH_PONTO  = () => SS.getSheetByName("Ponto");
const SH_INV    = () => SS.getSheetByName("Inventario");
const SH_TASKS  = () => SS.getSheetByName("Tarefas");

// ─── CORS HEADERS ─────────────────────────────────────────────────────────────
function corsOutput(data) {
  const output = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map(h => String(h).trim());
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

function findRowById(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) return i + 1; // 1-indexed
  }
  return -1;
}

function genId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ─── doGet ────────────────────────────────────────────────────────────────────
function doGet(e) {
  try {
    const users  = sheetToObjects(SH_USERS()).map(u => ({
      id:     Number(u.id),
      name:   u.name,
      role:   u.role,
      pin:    String(u.pin),
      avatar: u.avatar
    }));
    const ponto  = sheetToObjects(SH_PONTO()).map(r => ({
      id:        Number(r.id),
      userId:    Number(r.userId),
      userName:  r.userName,
      type:      r.type,
      time:      r.timestamp
    }));
    const inventory = sheetToObjects(SH_INV()).map(i => ({
      id:      Number(i.id),
      item:    i.item,
      addedBy: i.addedBy
    }));
    const tasks = sheetToObjects(SH_TASKS()).map(t => ({
      id:    Number(t.id),
      label: t.label,
      done:  String(t.done).toUpperCase() === "TRUE"
    }));

    return corsOutput({ ok: true, users, ponto, inventory, tasks });
  } catch(err) {
    return corsOutput({ ok: false, error: err.message });
  }
}

// ─── doPost ───────────────────────────────────────────────────────────────────
function doPost(e) {
  try {
    const body   = JSON.parse(e.postData.contents);
    const action = body.action;

    // ── ponto ──────────────────────────────────────────────────────────────────
    if (action === "ponto") {
      const id = genId();
      SH_PONTO().appendRow([
        id,
        body.userId,
        body.userName,
        body.type,
        new Date().toISOString()
      ]);
      return corsOutput({ ok: true, id });
    }

    // ── inventario_add ─────────────────────────────────────────────────────────
    if (action === "inventario_add") {
      const id = genId();
      SH_INV().appendRow([id, body.item, body.addedBy, new Date().toISOString()]);
      return corsOutput({ ok: true, id });
    }

    // ── inventario_remove ──────────────────────────────────────────────────────
    if (action === "inventario_remove") {
      const row = findRowById(SH_INV(), body.id);
      if (row > 0) SH_INV().deleteRow(row);
      return corsOutput({ ok: true });
    }

    // ── fecho_toggle ───────────────────────────────────────────────────────────
    if (action === "fecho_toggle") {
      const sheet = SH_TASKS();
      const row   = findRowById(sheet, body.id);
      if (row > 0) {
        // done is column 3 (index 2)
        sheet.getRange(row, 3).setValue(body.done ? "TRUE" : "FALSE");
      }
      return corsOutput({ ok: true });
    }

    // ── task_add ───────────────────────────────────────────────────────────────
    if (action === "task_add") {
      const id = genId();
      SH_TASKS().appendRow([id, body.label, "FALSE"]);
      return corsOutput({ ok: true, id });
    }

    // ── task_remove ────────────────────────────────────────────────────────────
    if (action === "task_remove") {
      const row = findRowById(SH_TASKS(), body.id);
      if (row > 0) SH_TASKS().deleteRow(row);
      return corsOutput({ ok: true });
    }

    // ── task_update ────────────────────────────────────────────────────────────
    if (action === "task_update") {
      const sheet = SH_TASKS();
      const row   = findRowById(sheet, body.id);
      if (row > 0) sheet.getRange(row, 2).setValue(body.label);
      return corsOutput({ ok: true });
    }

    // ── user_add ───────────────────────────────────────────────────────────────
    if (action === "user_add") {
      const id     = genId();
      const avatar = body.name.trim().substring(0, 2).toUpperCase();
      SH_USERS().appendRow([id, body.name.trim(), body.role, body.pin, avatar]);
      return corsOutput({ ok: true, id, avatar });
    }

    // ── user_remove ────────────────────────────────────────────────────────────
    if (action === "user_remove") {
      const row = findRowById(SH_USERS(), body.id);
      if (row > 0) SH_USERS().deleteRow(row);
      return corsOutput({ ok: true });
    }

    // ── user_update_pin ────────────────────────────────────────────────────────
    if (action === "user_update_pin") {
      const sheet = SH_USERS();
      const row   = findRowById(sheet, body.id);
      if (row > 0) sheet.getRange(row, 4).setValue(body.pin); // col 4 = pin
      return corsOutput({ ok: true });
    }

    return corsOutput({ ok: false, error: "Unknown action: " + action });
  } catch(err) {
    return corsOutput({ ok: false, error: err.message });
  }
}
