// ==========================================
// 1. DATA STANDAR SNI & REFERENSI TEKNIS
// ==========================================
const SNI_DATA = {
  "K-100": { semen: 247, pasir: 0.621, split: 0.740, air: 215, ember: "1 : 3 : 3.5", curing: "3 hari penyiraman, bekisting samping boleh dilepas 24 jam." },
  "K-175": { semen: 326, pasir: 0.543, split: 0.762, air: 215, ember: "1 : 2.5 : 3.5", curing: "5 hari penyiraman rutin, bongkar bekisting samping 2 hari." },
  "K-225": { semen: 371, pasir: 0.498, split: 0.776, air: 215, ember: "1 : 2 : 3", curing: "7 hari penyiraman rutin, penyangga dak dilepas minimal 14–21 hari." },
  "K-250": { semen: 384, pasir: 0.494, split: 0.770, air: 215, ember: "1 : 2 : 3", curing: "7 hari penyiraman rutin, penyangga dak dilepas minimal 21 hari." },
  "K-300": { semen: 413, pasir: 0.486, split: 0.756, air: 215, ember: "1 : 1.8 : 2.8", curing: "7–14 hari penyiraman intensif, gunakan vibrator saat pengecoran." },
  "K-350": { semen: 448, pasir: 0.476, split: 0.740, air: 215, ember: "1 : 1.5 : 2.5", curing: "14 hari penyiraman intensif, disarankan memakai beton Ready Mix." }
};

const BERAT_BESI = { 8: 0.395, 10: 0.617, 12: 0.888, 13: 1.042, 16: 1.578 };

let state = {
  unit: 'm',
  shape: 'kotak',
  rabList: JSON.parse(localStorage.getItem('beton_pro_rab') || '[]'),
  lastResult: null
};

// ==========================================
// 2. INISIALISASI TAMPILAN ANTARMUKA (UI)
// ==========================================
function initApp() {
  document.getElementById('panel-input').innerHTML = `
    <div class="card-title">
      <span>1. Parameter & Dimensi Pengecoran</span>
      <div class="pill-switch">
        <button type="button" id="btnUnitM" class="active" onclick="setUnit('m')">Meter (m)</button>
        <button type="button" id="btnUnitCm" onclick="setUnit('cm')">Sentimeter (cm)</button>
      </div>
    </div>
    <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">Isi Cepat (Preset Standar):</div>
    <div class="preset-group">
      <button type="button" class="preset-btn" onclick="applyPreset('dak')">Dak Lantai (6×4m, t=12cm)</button>
      <button type="button" class="preset-btn" onclick="applyPreset('sloof')">Sloof (15×20cm, P=20m)</button>
      <button type="button" class="preset-btn" onclick="applyPreset('kolom')">10 Kolom Bulat (Ø30cm, T=3m)</button>
      <button type="button" class="preset-btn" onclick="applyPreset('jalan')">Jalan Setapak (20×1.2m, t=10cm)</button>
    </div>
    <div class="grid-2">
      <div class="form-group">
        <label>Nama Pekerjaan / Bagian</label>
        <input type="text" id="projectName" value="Dak Lantai 2" oninput="hitung()">
      </div>
      <div class="form-group">
        <label>Mutu Beton (SNI 7394:2008)</label>
        <select id="concreteGrade" onchange="hitung()">
          <option value="K-100">K-100 (Lantai Kerja / Non-Struktural)</option>
          <option value="K-175">K-175 (Struktur Ringan / Kolom Praktis)</option>
          <option value="K-225" selected>K-225 (Struktur Umum / Rumah 2 Lantai)</option>
          <option value="K-250">K-250 (Struktur Menengah / Dak Beton)</option>
          <option value="K-300">K-300 (Struktur Berat / Jalan & Gedung)</option>
          <option value="K-350">K-350 (Beton Prategang / Industri)</option>
        </select>
      </div>
    </div>
    <label>Bentuk Struktur</label>
    <div class="shape-tabs">
      <div class="shape-tab active" id="tabKotak" onclick="setShape('kotak')">Balok / Plat / Dak</div>
      <div class="shape-tab" id="tabSilinder" onclick="setShape('silinder')">Kolom Bulat (Silinder)</div>
    </div>
    <div id="dimensiKotak" class="grid-3">
      <div class="form-group"><label id="lblP">Panjang (m)</label><input type="number" id="panjang" value="6" step="0.01" oninput="hitung()"></div>
      <div class="form-group"><label id="lblL">Lebar (m)</label><input type="number" id="lebar" value="4" step="0.01" oninput="hitung()"></div>
      <div class="form-group"><label id="lblT">Tinggi/Tebal (m)</label><input type="number" id="tinggi" value="0.12" step="0.01" oninput="hitung()"></div>
    </div>
    <div id="dimensiSilinder" class="grid-2" style="display:none;">
      <div class="form-group"><label id="lblD">Diameter (m)</label><input type="number" id="diameter" value="0.3" step="0.01" oninput="hitung()"></div>
      <div class="form-group"><label id="lblTSil">Tinggi Kolom (m)</label><input type="number" id="tinggiSil" value="3" step="0.01" oninput="hitung()"></div>
    </div>
    <div class="grid-3">
      <div class="form-group"><label>Jumlah Unit</label><input type="number" id="qty" value="1" min="1" oninput="hitung()"></div>
      <div class="form-group"><label>Faktor Susut</label>
        <select id="wastage" onchange="hitung()">
          <option value="0">0% (Volume Murni)</option>
          <option value="5" selected>5% (Standar Lapangan)</option>
          <option value="10">10% (Area Sulit / Banyak Tercecer)</option>
        </select>
      </div>
      <div class="form-group"><label>Kemasan Semen</label>
        <select id="bagWeight" onchange="hitung()">
          <option value="50" selected>Zak 50 kg</option>
          <option value="40">Zak 40 kg</option>
        </select>
      </div>
    </div>
    <div class="addon-box">
      <label class="checkbox-header"><input type="checkbox" id="cekBesi" checked onchange="toggleAddons()"> Hitung Estimasi Besi Tulangan (12m)</label>
      <div class="addon-body grid-3" id="bodyBesi">
        <div><label>Diameter Besi</label><select id="diaBesi" onchange="hitung()"><option value="8">Ø 8 mm</option><option value="10" selected>Ø 10 mm</option><option value="12">Ø 12 mm</option><option value="13">Ø 13 mm</option><option value="16">Ø 16 mm</option></select></div>
        <div><label>Rasio (kg/m³)</label><input type="number" id="rasioBesi" value="100" oninput="hitung()"></div>
        <div><label>Harga / Batang</label><input type="number" id="hargaBesi" value="85000" oninput="hitung()"></div>
      </div>
    </div>
    <div class="addon-box">
      <label class="checkbox-header"><input type="checkbox" id="cekBekisting" checked onchange="toggleAddons()"> Hitung Bekisting (Triplek 1.22×2.44m)</label>
      <div class="addon-body grid-2" id="bodyBekisting">
        <div><label>Sisi Cetakan</label><select id="tipeBekisting" onchange="hitung()"><option value="samping">Sisi Samping Saja (Sloof/Kolom/Pinggir Dak)</option><option value="bawah_samping">Sisi Samping + Alas Bawah (Dak Lantai 2 / Balok Gantung)</option></select></div>
        <div><label>Harga Triplek / Lembar</label><input type="number" id="hargaTriplek" value="135000" oninput="hitung()"></div>
      </div>
    </div>
    <div class="card-title" style="margin-top:8px;"><span>2. Harga Satuan Material (Rp)</span></div>
    <div class="grid-3">
      <div class="form-group"><label>Semen / Zak</label><input type="number" id="hargaSemen" value="65000" oninput="hitung()"></div>
      <div class="form-group"><label>Pasir / m³</label><input type="number" id="hargaPasir" value="250000" oninput="hitung()"></div>
      <div class="form-group"><label>Split / m³</label><input type="number" id="hargaSplit" value="300000" oninput="hitung()"></div>
    </div>
    <button type="button" class="btn-primary" onclick="hitung()">Hitung Kebutuhan &amp; Biaya</button>
  `;
  renderRabTable();
  renderPanduan();
  hitung();
}
// ==========================================
// 3. PENGATUR SATUAN, BENTUK & PRESET
// ==========================================
function setUnit(u) {
  if (state.unit === u) return;
  const factor = u === 'cm' ? 100 : 0.01;
  ['panjang', 'lebar', 'tinggi', 'diameter', 'tinggiSil'].forEach(id => {
    const el = document.getElementById(id);
    if (el && el.value) el.value = Number((parseFloat(el.value) * factor).toFixed(2));
  });
  state.unit = u;
  document.getElementById('btnUnitM').classList.toggle('active', u === 'm');
  document.getElementById('btnUnitCm').classList.toggle('active', u === 'cm');
  const s = '(' + u + ')';
  document.getElementById('lblP').innerText = 'Panjang ' + s;
  document.getElementById('lblL').innerText = 'Lebar ' + s;
  document.getElementById('lblT').innerText = 'Tinggi/Tebal ' + s;
  document.getElementById('lblD').innerText = 'Diameter ' + s;
  document.getElementById('lblTSil').innerText = 'Tinggi Kolom ' + s;
  hitung();
}

function setShape(sh) {
  state.shape = sh;
  document.getElementById('tabKotak').classList.toggle('active', sh === 'kotak');
  document.getElementById('tabSilinder').classList.toggle('active', sh === 'silinder');
  document.getElementById('dimensiKotak').style.display = sh === 'kotak' ? 'grid' : 'none';
  document.getElementById('dimensiSilinder').style.display = sh === 'silinder' ? 'grid' : 'none';
  hitung();
}

function toggleAddons() {
  document.getElementById('bodyBesi').style.display = document.getElementById('cekBesi').checked ? 'grid' : 'none';
  document.getElementById('bodyBekisting').style.display = document.getElementById('cekBekisting').checked ? 'grid' : 'none';
  hitung();
}

function applyPreset(type) {
  setUnit('m');
  if (type === 'dak') {
    setShape('kotak');
    document.getElementById('projectName').value = 'Dak Lantai Rumah';
    document.getElementById('concreteGrade').value = 'K-225';
    document.getElementById('panjang').value = 6;
    document.getElementById('lebar').value = 4;
    document.getElementById('tinggi').value = 0.12;
    document.getElementById('qty').value = 1;
    document.getElementById('tipeBekisting').value = 'bawah_samping';
  } else if (type === 'sloof') {
    setShape('kotak');
    document.getElementById('projectName').value = 'Sloof Struktur Utama';
    document.getElementById('concreteGrade').value = 'K-225';
    document.getElementById('panjang').value = 20;
    document.getElementById('lebar').value = 0.15;
    document.getElementById('tinggi').value = 0.20;
    document.getElementById('qty').value = 1;
    document.getElementById('tipeBekisting').value = 'samping';
  } else if (type === 'kolom') {
    setShape('silinder');
    document.getElementById('projectName').value = 'Kolom Bulat Teras';
    document.getElementById('concreteGrade').value = 'K-250';
    document.getElementById('diameter').value = 0.30;
    document.getElementById('tinggiSil').value = 3;
    document.getElementById('qty').value = 10;
    document.getElementById('tipeBekisting').value = 'samping';
  } else if (type === 'jalan') {
    setShape('kotak');
    document.getElementById('projectName').value = 'Rabat Jalan Lingkungan';
    document.getElementById('concreteGrade').value = 'K-175';
    document.getElementById('panjang').value = 20;
    document.getElementById('lebar').value = 1.2;
    document.getElementById('tinggi').value = 0.10;
    document.getElementById('qty').value = 1;
    document.getElementById('tipeBekisting').value = 'samping';
  }
  hitung();
}

// ==========================================
// 4. DIAGRAM PENAMPANG SVG DINAMIS
// ==========================================
function buatDiagramSVG(shape, dims, pakaiBesi) {
  const ns = 'http://w3.org';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 320 135');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '135');

  const addEl = (tag, attrs, text) => {
    const el = document.createElementNS(ns, tag);
    for (let k in attrs) el.setAttribute(k, attrs[k]);
    if (text) el.textContent = text;
    svg.appendChild(el);
  };

  if (shape === 'kotak') {
    addEl('polygon', { points: '65,45 195,45 235,25 105,25', fill: '#334155', stroke: '#38bdf8', 'stroke-width': '1.5' });
    addEl('polygon', { points: '65,45 195,45 195,95 65,95', fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': '1.5' });
    addEl('polygon', { points: '195,45 235,25 235,75 195,95', fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': '1.5' });
    if (pakaiBesi) {
      addEl('rect', { x: '73', y: '53', width: '114', height: '34', fill: 'none', stroke: '#f59e0b', 'stroke-width': '1.5', 'stroke-dasharray': '4,2' });
      [[75,55],[130,55],[185,55],[75,85],[130,85],[185,85]].forEach(c => {
        addEl('circle', { cx: c[0], cy: c[1], r: '3', fill: '#fbbf24' });
      });
    }
    addEl('text', { x: '130', y: '114', fill: '#94a3b8', 'font-size': '11', 'text-anchor': 'middle' }, 'P: ' + dims.p + 'm');
    addEl('text', { x: '245', y: '55', fill: '#94a3b8', 'font-size': '11' }, 'T: ' + dims.t + 'm');
    addEl('text', { x: '225', y: '22', fill: '#94a3b8', 'font-size': '11' }, 'L: ' + dims.l + 'm');
  } else {
    addEl('rect', { x: '115', y: '30', width: '80', height: '75', fill: '#1e293b', stroke: '#38bdf8', 'stroke-width': '1.5' });
    addEl('ellipse', { cx: '155', cy: '30', rx: '40', ry: '12', fill: '#334155', stroke: '#38bdf8', 'stroke-width': '1.5' });
    addEl('path', { d: 'M115,105 A40,12 0 0,0 195,105', fill: 'none', stroke: '#38bdf8', 'stroke-width': '1.5' });
    if (pakaiBesi) {
      addEl('ellipse', { cx: '155', cy: '30', rx: '30', ry: '8', fill: 'none', stroke: '#f59e0b', 'stroke-width': '1.5', 'stroke-dasharray': '3,2' });
      [[125,30],[185,30],[155,22],[155,38]].forEach(c => {
        addEl('circle', { cx: c[0], cy: c[1], r: '2.8', fill: '#fbbf24' });
      });
    }
    addEl('text', { x: '155', y: '126', fill: '#94a3b8', 'font-size': '11', 'text-anchor': 'middle' }, 'Diameter (Ø): ' + dims.d + 'm');
    addEl('text', { x: '205', y: '72', fill: '#94a3b8', 'font-size': '11' }, 'T: ' + dims.t + 'm');
  }
  return svg.outerHTML;
}
// ==========================================
// 5. MESIN HITUNG UTAMA & TAMPILAN HASIL
// ==========================================
function hitung() {
  const nama = document.getElementById('projectName').value || 'Pekerjaan Beton';
  const mutu = document.getElementById('concreteGrade').value;
  const koef = SNI_DATA[mutu];
  const scale = state.unit === 'cm' ? 0.01 : 1;

  const p = (parseFloat(document.getElementById('panjang').value) || 0) * scale;
  const l = (parseFloat(document.getElementById('lebar').value) || 0) * scale;
  const t = (parseFloat(document.getElementById('tinggi').value) || 0) * scale;
  const d = (parseFloat(document.getElementById('diameter').value) || 0) * scale;
  const tSil = (parseFloat(document.getElementById('tinggiSil').value) || 0) * scale;
  const qty = parseInt(document.getElementById('qty').value) || 1;
  const susut = parseFloat(document.getElementById('wastage').value) || 0;
  const zakKg = parseInt(document.getElementById('bagWeight').value) || 50;

  let volSatuan = 0;
  let luasBekSatuan = 0;
  const tipeBek = document.getElementById('tipeBekisting').value;

  if (state.shape === 'kotak') {
    volSatuan = p * l * t;
    const sisiSamping = 2 * (p + l) * t;
    const sisiBawah = p * l;
    luasBekSatuan = tipeBek === 'bawah_samping' ? (sisiSamping + sisiBawah) : sisiSamping;
  } else {
    const r = d / 2;
    volSatuan = Math.PI * r * r * tSil;
    luasBekSatuan = Math.PI * d * tSil;
  }

  const volBersih = volSatuan * qty;
  const volTotal = volBersih * (1 + susut / 100);

  const semenKg = volTotal * koef.semen;
  const jmlZak = Math.ceil(semenKg / zakKg);
  const pasirM3 = Number((volTotal * koef.pasir).toFixed(2));
  const splitM3 = Number((volTotal * koef.split).toFixed(2));
  const airLiter = Math.ceil(volTotal * koef.air);

  const pakaiBesi = document.getElementById('cekBesi').checked;
  const diaBesi = parseInt(document.getElementById('diaBesi').value);
  const rasioBesi = parseFloat(document.getElementById('rasioBesi').value) || 100;
  const hargaBesi = parseFloat(document.getElementById('hargaBesi').value) || 0;
  let besiKg = 0, besiBatang = 0, biayaBesi = 0;

  if (pakaiBesi && volTotal > 0) {
    besiKg = Math.round(volTotal * rasioBesi);
    besiBatang = Math.ceil(besiKg / (BERAT_BESI[diaBesi] * 12));
    biayaBesi = besiBatang * hargaBesi;
  }

  const pakaiBek = document.getElementById('cekBekisting').checked;
  const hargaTriplek = parseFloat(document.getElementById('hargaTriplek').value) || 0;
  const luasBekTotal = Number((luasBekSatuan * qty).toFixed(2));
  const jmlTriplek = pakaiBek ? Math.ceil(luasBekTotal / 2.97) : 0;
  const biayaBek = jmlTriplek * hargaTriplek;

  const hSemen = parseFloat(document.getElementById('hargaSemen').value) || 0;
  const hPasir = parseFloat(document.getElementById('hargaPasir').value) || 0;
  const hSplit = parseFloat(document.getElementById('hargaSplit').value) || 0;
  const totalBiaya = Math.round((jmlZak * hSemen) + (pasirM3 * hPasir) + (splitM3 * hSplit) + biayaBesi + biayaBek);

  const molen7 = Math.ceil(volTotal / 7);
  const molen3 = Math.ceil(volTotal / 3);

  state.lastResult = {
    nama, mutu, qty,
    volTotal: Number(volTotal.toFixed(2)),
    jmlZak, zakKg, pasirM3, splitM3,
    besiBatang, diaBesi, jmlTriplek, totalBiaya
  };

  const teksWA = '*ESTIMASI MATERIAL BETON*\n' +
    'Proyek: ' + nama + ' (' + qty + ' unit)\n' +
    'Mutu: ' + mutu + ' (Susut ' + susut + '%)\n' +
    'Volume Total: ' + volTotal.toFixed(2) + ' m3\n\n' +
    '*Daftar Belanja:*\n' +
    '- Semen (' + zakKg + 'kg): ' + jmlZak + ' Zak\n' +
    '- Pasir Beton: ' + pasirM3 + ' m3\n' +
    '- Split / Kerikil: ' + splitM3 + ' m3\n' +
    (pakaiBesi ? '- Besi D' + diaBesi + 'mm (12m): ' + besiBatang + ' Batang\n' : '') +
    (pakaiBek ? '- Triplek Bekisting: ' + jmlTriplek + ' Lembar\n' : '') +
    '\n*Estimasi Total: Rp ' + totalBiaya.toLocaleString('id-ID') + '*';

  const dimsSVG = { p: p.toFixed(2), l: l.toFixed(2), t: (state.shape === 'kotak' ? t : tSil).toFixed(2), d: d.toFixed(2) };
  const svgHtml = buatDiagramSVG(state.shape, dimsSVG, pakaiBesi);

  const panel = document.getElementById('panel-hasil');
  panel.innerHTML =
    '<div class="card-title"><span>3. Hasil Perhitungan & Blueprint</span><span style="font-size:0.8rem;color:var(--muted);">' + mutu + '</span></div>' +
    '<div class="blueprint-box"><span class="blueprint-label">PENAMPANG 3D (' + state.shape.toUpperCase() + ')</span>' + svgHtml +
    '<div class="blueprint-info">Volume Bersih: ' + volBersih.toFixed(2) + ' m³ | Total (+Susut): ' + volTotal.toFixed(2) + ' m³</div></div>' +
    '<div class="result-hero"><div class="hero-vol"><span>Volume Beton Total</span><strong>' + volTotal.toFixed(2) + ' m³</strong></div>' +
    '<div class="hero-cost"><span>Estimasi Total Biaya</span><strong>Rp ' + totalBiaya.toLocaleString('id-ID') + '</strong></div></div>' +
    '<ul class="res-list">' +
   '<li class="res-item"><span>Semen (' + zakKg + ' kg)</span><strong>' + jmlZak + ' Zak (' + Math.round(semenKg).toLocaleString('id-ID') + ' kg)</strong></li>' +
    '<li class="res-item"><span>Pasir Beton</span><strong>' + pasirM3 + ' m³</strong></li>' +
    '<li class="res-item"><span>Kerikil / Split</span><strong>' + splitM3 + ' m³</strong></li>' +
    '<li class="res-item"><span>Air Kerja</span><strong>' + airLiter.toLocaleString('id-ID') + ' Liter</strong></li>' +
    (pakaiBesi ? '<li class="res-item"><span>Besi Tulangan Ø' + diaBesi + 'mm (12m)</span><strong>' + besiBatang + ' Batang (±' + besiKg.toLocaleString('id-ID') + ' kg)</strong></li>' : '') +
    (pakaiBek ? '<li class="res-item"><span>Bekisting Triplek (1.22×2.44m)</span><strong>' + jmlTriplek + ' Lembar (' + luasBekTotal + ' m²)</strong></li>' : '') +
    '<li class="res-item"><span>Opsi Ready Mix (Truk Molen)</span><strong>' + molen7 + ' Truk (7m³) / ' + molen3 + ' Mini (3m³)</strong></li>' +
    '</ul>' +
    '<div class="info-card"><strong>Takaran Adukan Manual (Ember Cor):</strong> Perbandingan lapangan untuk ' + mutu + ' adalah <strong>' + koef.ember + '</strong> (Semen : Pasir : Split).</div>' +
    '<div class="curing-card"><strong>Jadwal Perawatan & Bongkar:</strong> ' + koef.curing + '</div>' +
    '<button type="button" class="btn-add-rab" onclick="tambahKeRab()">+ Simpan ke Rekapitulasi RAB Proyek</button>' +
    '<div class="btn-group">' +
    '<button type="button" class="btn-secondary" onclick="window.print()">Simpan / Cetak PDF</button>' +
    '<a class="btn-wa" target="_blank" href="https://wa.me' + encodeURIComponent(teksWA) + '">Kirim ke WhatsApp</a>' +
    '</div>';
}

// ==========================================
// 6. REKAPITULASI MULTI-ITEM RAB & EKSPOR CSV
// ==========================================
function tambahKeRab() {
  if (!state.lastResult || state.lastResult.volTotal <= 0) return;
  state.rabList.push(Object.assign({ id: Date.now() }, state.lastResult));
  localStorage.setItem('beton_pro_rab', JSON.stringify(state.rabList));
  renderRabTable();
}

function hapusRab(id) {
  state.rabList = state.rabList.filter(item => item.id !== id);
  localStorage.setItem('beton_pro_rab', JSON.stringify(state.rabList));
  renderRabTable();
}

function renderRabTable() {
  const box = document.getElementById('panel-rab');
  if (!state.rabList.length) {
    box.innerHTML = '<div class="card-title"><span>4. Rekapitulasi RAB Multi-Item Proyek</span></div><p style="font-size:0.85rem;color:var(--muted);">Belum ada item disimpan. Klik tombol <strong>+ Simpan ke Rekapitulasi RAB Proyek</strong> untuk menggabungkan beberapa bagian bangunan (misal: Pondasi + Sloof + Kolom + Dak).</p>';
    return;
  }
  let totVol = 0, totZak = 0, totPasir = 0, totSplit = 0, totBiaya = 0;
  let rows = '';
  state.rabList.forEach(item => {
    totVol += item.volTotal; totZak += item.jmlZak;
    totPasir += item.pasirM3; totSplit += item.splitM3; totBiaya += item.totalBiaya;
    rows += '<tr><td><strong>' + item.nama + '</strong><br><small>' + item.mutu + ' (' + item.qty + ' unit)</small></td>' +
      '<td>' + item.volTotal.toFixed(2) + ' m³</td>' +
      '<td>' + item.jmlZak + ' Zak</td>' +
      '<td>' + item.pasirM3 + ' / ' + item.splitM3 + ' m³</td>' +
      '<td>Rp ' + item.totalBiaya.toLocaleString('id-ID') + '</td>' +
      '<td><button class="btn-del" onclick="hapusRab(' + item.id + ')">Hapus</button></td></tr>';
  });
  box.innerHTML =
    '<div class="card-title"><span>4. Rekapitulasi RAB Multi-Item Proyek</span>' +
    '<button type="button" class="btn-csv" onclick="exportCSV()">Unduh Excel (.CSV)</button></div>' +
    '<div class="table-wrap"><table><thead><tr><th>Pekerjaan</th><th>Volume</th><th>Semen</th><th>Pasir / Split</th><th>Subtotal</th><th>Aksi</th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr style="background:#f8fafc;font-weight:700;"><td>TOTAL PROYEK</td><td>' + totVol.toFixed(2) + ' m³</td><td>' + totZak + ' Zak</td>' +
    '<td>' + totPasir.toFixed(2) + ' / ' + totSplit.toFixed(2) + ' m³</td><td style="color:var(--success);">Rp ' + totBiaya.toLocaleString('id-ID') + '</td><td></td></tr></tfoot></table></div>';
}

function exportCSV() {
  let csv = 'Pekerjaan,Mutu,Unit,Volume (m3),Semen (Zak),Pasir (m3),Split (m3),Besi (Batang),Triplek (Lembar),Estimasi Biaya (Rp)\n';
  state.rabList.forEach(r => {
    csv += '"' + r.nama + '",' + r.mutu + ',' + r.qty + ',' + r.volTotal + ',' + r.jmlZak + ',' + r.pasirM3 + ',' + r.splitM3 + ',' + r.besiBatang + ',' + r.jmlTriplek + ',' + r.totalBiaya + '\n';
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'Rekap_RAB_Beton_Pro.csv';
  link.click();
}
// ==========================================
// 7. PANDUAN TEKNIS & SOP LAPANGAN
// ==========================================
function renderPanduan() {
  const el = document.getElementById('panel-panduan');
  if (!el) return;
  el.innerHTML =
    '<div class="card">' +
      '<div class="card-title"><span>5. Bahan-Bahan yang Diperlukan dalam Perhitungan Beton</span></div>' +
      '<div class="guide-grid-4">' +
        '<div class="mat-box mat-semen"><h4>Semen</h4><p><strong>Fungsi:</strong> Bahan pengikat utama</p><p><strong>Jenis:</strong> Portland Cement (PCC/OPC)</p><p><strong>Satuan:</strong> Kilogram (kg) atau Sak (40/50 kg)</p><p><strong>Penyimpanan:</strong> Tempat kering &amp; tertutup rapat</p></div>' +
        '<div class="mat-box mat-pasir"><h4>Pasir</h4><p><strong>Fungsi:</strong> Agregat halus pengisi rongga</p><p><strong>Jenis:</strong> Pasir beton/sungai bersih</p><p><strong>Satuan:</strong> Meter kubik (m³)</p><p><strong>Syarat:</strong> Bersih, bebas lumpur &amp; organik</p></div>' +
        '<div class="mat-box mat-split"><h4>Kerikil / Split</h4><p><strong>Fungsi:</strong> Agregat kasar pembentuk struktur</p><p><strong>Jenis:</strong> Split batu pecah/sungai</p><p><strong>Satuan:</strong> Meter kubik (m³)</p><p><strong>Ukuran:</strong> 10–20 mm atau 20–30 mm</p></div>' +
        '<div class="mat-box mat-air"><h4>Air</h4><p><strong>Fungsi:</strong> Reaksi hidrasi dengan semen</p><p><strong>Jenis:</strong> Air bersih tawar</p><p><strong>Satuan:</strong> Liter (L)</p><p><strong>Syarat:</strong> Bersih, tidak keruh, tidak asin</p></div>' +
      '</div>' +
      '<div class="guide-grid-3">' +
        '<div class="step-card"><h4>+ Admixture (Opsional)</h4><p>Bahan kimia tambahan untuk meningkatkan kualitas beton (plasticizer, retarder, accelerator).</p></div>' +
        '<div class="step-card"><h4>+ Besi Tulangan (Opsional)</h4><p>Untuk beton bertulang guna meningkatkan kekuatan tarik struktur.</p></div>' +
        '<div class="step-card"><h4>+ Bekisting (Opsional)</h4><p>Cetakan kayu/triplek/metal untuk membentuk beton sesuai desain.</p></div>' +
      '</div>' +
    '</div>' +

    '<div class="card">' +
      '<div class="card-title"><span>6. Prosedur Pencampuran &amp; Pengecoran Beton Teruji</span></div>' +
      '<div class="guide-grid-2" style="margin-bottom:12px;">' +
        '<div class="step-card"><h4>1. Persiapan Material (Sebelum Pencampuran)</h4><ul>' +
          '<li><strong>Pemeriksaan Semen:</strong> Tidak menggumpal, wadah utuh, usia simpan maksimal 3 bulan.</li>' +
          '<li><strong>Kualitas Air:</strong> Bersih tanpa minyak, garam, atau zat organik.</li>' +
          '<li><strong>Kondisi Pasir (SSD):</strong> Jenuh kering permukaan (tidak terlalu basah/kering).</li>' +
          '<li><strong>Kebersihan Agregat:</strong> Bebas lumpur (kandungan lumpur maks 5% pada pasir, 1% pada kerikil).</li>' +
          '<li><strong>Suhu Material:</strong> Suhu campuran optimal 10–32°C.</li>' +
        '</ul></div>' +
        '<div class="step-card"><h4>2. Urutan Pencampuran Menggunakan Molen</h4><ol>' +
          '<li><strong>Basahi Molen:</strong> Putar molen dengan sedikit air agar dinding tidak menyerap air adukan.</li>' +
          '<li><strong>Masukkan Kerikil + 50% Air:</strong> Aduk 30 detik untuk membersihkan agregat.</li>' +
          '<li><strong>Tambahkan Semen:</strong> Masukkan semen perlahan sambil molen berputar (30 detik).</li>' +
          '<li><strong>Tambahkan Pasir:</strong> Masukkan pasir bertahap hingga tercampur merata.</li>' +
          '<li><strong>Tambahkan Sisa Air (50%):</strong> Aduk hingga homogen (total waktu 3–5 menit).</li>' +
        '</ol></div>' +
      '</div>' +
      '<div class="guide-grid-2">' +
        '<div class="step-card"><h4>3. Pengujian Konsistensi Beton (Slump Test)</h4><ul>' +
          '<li><strong>Pondasi &amp; Lantai:</strong> Nilai slump standar 5–10 cm.</li>' +
          '<li><strong>Kolom &amp; Balok:</strong> Nilai slump standar 8–12 cm.</li>' +
          '<li><strong>Plat Lantai:</strong> Nilai slump standar 10–15 cm.</li>' +
          '<li><strong>Beton Pompa:</strong> Nilai slump standar 12–18 cm.</li>' +
        '</ul></div>' +
        '<div class="step-card"><h4>4. Pengecoran &amp; Pemadatan</h4><ul>' +
          '<li><strong>Waktu Penggunaan:</strong> Maksimal 2 jam setelah pencampuran (ideal 30–60 menit).</li>' +
          '<li><strong>Tinggi Penuangan:</strong> Maksimal 1,5 meter untuk mencegah segregasi (pemisahan kerikil).</li>' +
          '<li><strong>Pemadatan Vibrator:</strong> Celupkan vertikal 5–15 detik per titik, jangan terlalu lama.</li>' +
          '<li><strong>Pengecoran Berlapis:</strong> Cor tiap lapis 30–50 cm dan padatkan tiap lapisan.</li>' +
        '</ul></div>' +
      '</div>' +
    '</div>' +

    '<div class="card">' +
      '<div class="card-title"><span>7. Curing (Perawatan Beton) &amp; Tips Profesional</span></div>' +
      '<div class="guide-grid-2" style="margin-bottom:12px;">' +
        '<div class="step-card"><h4>Jadwal Curing Wajib &amp; Bongkar Bekisting</h4><ul>' +
          '<li><strong>Hari 1–3 (4–6 kali/hari):</strong> Fase paling kritis, jaga beton tetap lembab terus-menerus.</li>' +
          '<li><strong>Hari 4–7 (3–4 kali/hari):</strong> Beton mencapai ±65% kekuatan rencana.</li>' +
          '<li><strong>Hari 8–14 (2–3 kali/hari):</strong> Beton mencapai ±85% kekuatan rencana.</li>' +
          '<li><strong>Bongkar Bekisting:</strong> Dinding/kolom 2–3 hari; Plat &amp; balok penyangga 14–21 hari; Beban penuh 28 hari.</li>' +
        '</ul></div>' +
        '<div class="step-card"><h4>Metode Curing &amp; Kontrol Kualitas</h4><ul>' +
          '<li><strong>Water Curing:</strong> Genangi air, siram berkala, atau tutup dengan karung goni basah.</li>' +
          '<li><strong>Membrane Curing:</strong> Tutup rapat dengan lembaran plastik untuk mencegah penguapan air.</li>' +
          '<li><strong>Kontrol Kualitas:</strong> Buat benda uji kubus (15×15×15 cm) minimal 3 buah untuk uji kuat tekan umur 7, 14, dan 28 hari.</li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="warn-box"><strong>Larangan Mutlak di Lapangan:</strong> JANGAN menambah air berlebihan pada adukan yang sudah jadi, jangan mencampur beton lama dengan beton baru, dan hindari pengecoran saat hujan deras tanpa pelindung.</div>' +
    '</div>';
}
document.addEventListener('DOMContentLoaded', initApp);
