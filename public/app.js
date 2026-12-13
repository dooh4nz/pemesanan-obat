let daftarObat = [];
let daftarPemesan = [];
let daftarPesanan = [];
let keranjang = [];

const formatRupiah = (angka) => {
  return "Rp " + Number(angka).toLocaleString("id-ID");
};

const showAlert = (message, type = "success") => {
  const box = document.getElementById("alert-box");
  box.textContent = message;
  box.className = `alert alert-${type}`;
  setTimeout(() => {
    box.className = "alert hidden";
  }, 4500);
};

const switchTab = (tabName, btn) => {
  document.querySelectorAll(".tab-section").forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach((el) => el.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  btn.classList.add("active");

  if (tabName === "riwayat") {
    loadPesanan();
  }
};

// ==========================================
// 1. LOAD & RENDER DATA OBAT
// ==========================================
const loadObat = async () => {
  const res = await fetch("/api/obat");
  const json = await res.json();
  if (json.success) {
    daftarObat = json.data;
    renderKatalogObat();
    renderMasterObat();
  }
};

const getBadgeKategori = (kategori) => {
  if (kategori === "Obat Bebas") return "badge-bebas";
  if (kategori === "Obat Bebas Terbatas") return "badge-terbatas";
  return "badge-keras";
};

const renderKatalogObat = () => {
  const tbody = document.getElementById("tbody-katalog-obat");
  tbody.innerHTML = "";

  daftarObat.forEach((obat) => {
    const habis = obat.stok <= 0;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${obat.kode_obat}</td>
      <td><strong>${obat.nama_obat}</strong><br><small>${obat.satuan}</small></td>
      <td><span class="badge ${getBadgeKategori(obat.kategori)}">${obat.kategori}</span></td>
      <td>${formatRupiah(obat.harga_satuan)}</td>
      <td><strong>${obat.stok}</strong></td>
      <td>
        <input type="number" id="qty-${obat.id_obat}" class="qty-input" value="1" min="1" max="${obat.stok}" ${habis ? "disabled" : ""} />
      </td>
      <td>
        <button class="btn btn-primary btn-sm" onclick="tambahKeKeranjang(${obat.id_obat})" ${habis ? "disabled" : ""}>
          ${habis ? "Habis" : "+ Keranjang"}
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
};

const renderMasterObat = () => {
  const tbody = document.getElementById("tbody-master-obat");
  tbody.innerHTML = "";

  daftarObat.forEach((obat) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${obat.kode_obat}</td>
      <td><strong>${obat.nama_obat}</strong></td>
      <td><span class="badge ${getBadgeKategori(obat.kategori)}">${obat.kategori}</span></td>
      <td>${obat.satuan}</td>
      <td>${formatRupiah(obat.harga_satuan)}</td>
      <td><strong>${obat.stok}</strong></td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="bukaModalEdit(${obat.id_obat})">Edit Harga &amp; Stok</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
};

const tambahObat = async (e) => {
  e.preventDefault();
  const payload = {
    kode_obat: document.getElementById("kode_obat").value,
    nama_obat: document.getElementById("nama_obat").value,
    kategori: document.getElementById("kategori").value,
    satuan: document.getElementById("satuan").value,
    harga_satuan: Number(document.getElementById("harga_satuan").value),
    stok: Number(document.getElementById("stok").value),
  };

  const res = await fetch("/api/obat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();

  if (json.success) {
    showAlert(json.message, "success");
    document.getElementById("form-tambah-obat").reset();
    loadObat();
  } else {
    showAlert(json.message, "error");
  }
};

const bukaModalEdit = (idObat) => {
  const obat = daftarObat.find((o) => o.id_obat === idObat);
  if (!obat) return;

  document.getElementById("edit-id-obat").value = obat.id_obat;
  document.getElementById("edit-nama-obat").value = obat.nama_obat;
  document.getElementById("edit-harga-obat").value = obat.harga_satuan;
  document.getElementById("edit-stok-obat").value = obat.stok;
  document.getElementById("modal-edit-obat").classList.remove("hidden");
};

const tutupModalEdit = () => {
  document.getElementById("modal-edit-obat").classList.add("hidden");
};

const simpanEditObat = async (e) => {
  e.preventDefault();
  const idObat = document.getElementById("edit-id-obat").value;
  const payload = {
    nama_obat: document.getElementById("edit-nama-obat").value,
    harga_satuan: Number(document.getElementById("edit-harga-obat").value),
    stok: Number(document.getElementById("edit-stok-obat").value),
  };

  const res = await fetch(`/api/obat/${idObat}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();

  if (json.success) {
    showAlert(json.message, "success");
    tutupModalEdit();
    loadObat();
  } else {
    showAlert(json.message, "error");
  }
};

// ==========================================
// 2. DATA PEMESAN (BARU / TERSIMPAN)
// ==========================================
const loadPemesan = async () => {
  const res = await fetch("/api/pemesan");
  const json = await res.json();
  if (json.success) {
    daftarPemesan = json.data;
    const select = document.getElementById("select-pemesan");
    select.innerHTML = '<option value="">-- Pilih Pemesan Tersimpan --</option>';
    daftarPemesan.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id_pemesan;
      opt.textContent = `${p.nama_lengkap} (${p.no_telepon})`;
      select.appendChild(opt);
    });
  }
};

const toggleModePemesan = () => {
  const mode = document.querySelector('input[name="modePemesan"]:checked').value;
  const wrap = document.getElementById("pilih-pemesan-wrap");
  const fields = ["nama_lengkap", "no_telepon", "alamat"];

  if (mode === "lama") {
    wrap.classList.remove("hidden");
    fields.forEach((id) => (document.getElementById(id).readOnly = true));
  } else {
    wrap.classList.add("hidden");
    document.getElementById("select-pemesan").value = "";
    fields.forEach((id) => {
      const el = document.getElementById(id);
      el.readOnly = false;
      el.value = "";
    });
    document.getElementById("catatan_resep").value = "";
  }
};

const isiOtomatisPemesan = () => {
  const id = Number(document.getElementById("select-pemesan").value);
  const p = daftarPemesan.find((item) => item.id_pemesan === id);
  if (p) {
    document.getElementById("nama_lengkap").value = p.nama_lengkap;
    document.getElementById("no_telepon").value = p.no_telepon;
    document.getElementById("alamat").value = p.alamat;
    document.getElementById("catatan_resep").value = p.catatan_resep || "";
  }
};

// ==========================================
// 3. KERANJANG & PERTUKARAN JSON PEMESANAN
// ==========================================
const tambahKeKeranjang = (idObat) => {
  const obat = daftarObat.find((o) => o.id_obat === idObat);
  const inputQty = document.getElementById(`qty-${idObat}`);
  const jumlah = Number(inputQty.value);

  if (!jumlah || jumlah < 1) {
    showAlert("Jumlah pemesanan minimal 1 unit.", "error");
    return;
  }

  const itemAda = keranjang.find((k) => k.id_obat === idObat);
  const totalDiminta = (itemAda ? itemAda.jumlah : 0) + jumlah;

  if (totalDiminta > obat.stok) {
    showAlert(
      `Jumlah pesanan (${totalDiminta}) melebihi stok '${obat.nama_obat}' yang tersedia (${obat.stok} ${obat.satuan}).`,
      "error"
    );
    return;
  }

  if (itemAda) {
    itemAda.jumlah += jumlah;
  } else {
    keranjang.push({
      id_obat: obat.id_obat,
      nama_obat: obat.nama_obat,
      harga_satuan: obat.harga_satuan,
      jumlah,
    });
  }

  renderKeranjang();
};

const hapusDariKeranjang = (idObat) => {
  keranjang = keranjang.filter((k) => k.id_obat !== idObat);
  renderKeranjang();
};

const renderKeranjang = () => {
  const tbody = document.getElementById("tbody-keranjang");
  tbody.innerHTML = "";
  let total = 0;

  if (keranjang.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Keranjang masih kosong.</td></tr>';
    document.getElementById("label-total-bayar").textContent = "Rp 0";
    return;
  }

  keranjang.forEach((item) => {
    const subtotal = item.harga_satuan * item.jumlah;
    total += subtotal;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nama_obat}</td>
      <td>${formatRupiah(item.harga_satuan)}</td>
      <td>${item.jumlah}</td>
      <td>${formatRupiah(subtotal)}</td>
      <td><button type="button" class="btn btn-danger" onclick="hapusDariKeranjang(${item.id_obat})">X</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("label-total-bayar").textContent = formatRupiah(total);
};

const prosesPemesanan = async (e) => {
  e.preventDefault();

  if (keranjang.length === 0) {
    showAlert("Pilih minimal 1 obat ke keranjang sebelum memesan.", "error");
    return;
  }

  const mode = document.querySelector('input[name="modePemesan"]:checked').value;
  const idPemesanTerpilih = document.getElementById("select-pemesan").value;

  if (mode === "lama" && !idPemesanTerpilih) {
    showAlert("Silakan pilih data pemesan tersimpan terlebih dahulu.", "error");
    return;
  }

  const dataPemesan =
    mode === "lama"
      ? {
          id_pemesan: Number(idPemesanTerpilih),
          catatan_resep: document.getElementById("catatan_resep").value,
        }
      : {
          nama_lengkap: document.getElementById("nama_lengkap").value.trim(),
          no_telepon: document.getElementById("no_telepon").value.trim(),
          alamat: document.getElementById("alamat").value.trim(),
          catatan_resep: document.getElementById("catatan_resep").value.trim(),
        };

  // Susun payload JSON sesuai spesifikasi soal
  const payload = {
    pemesan: dataPemesan,
    items: keranjang.map((item) => ({
      id_obat: item.id_obat,
      nama_obat: item.nama_obat,
      jumlah: item.jumlah,
      harga_saat_pesan: item.harga_satuan,
      subtotal: item.harga_satuan * item.jumlah,
    })),
  };

  const res = await fetch("/api/pesanan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = await res.json();

  if (json.success) {
    showAlert(`Transaksi ${json.kode_transaksi} berhasil disimpan!`, "success");
    keranjang = [];
    renderKeranjang();
    document.getElementById("form-pemesanan").reset();
    toggleModePemesan();
    await loadObat();
    await loadPemesan();
    tampilkanStruk(json.data);
  } else {
    showAlert(json.message, "error");
  }
};

// ==========================================
// 4. RIWAYAT & TAMPILAN STRUK CETAK
// ==========================================
const loadPesanan = async () => {
  const res = await fetch("/api/pesanan");
  const json = await res.json();
  if (json.success) {
    daftarPesanan = json.data;
    const tbody = document.getElementById("tbody-riwayat");
    tbody.innerHTML = "";

    daftarPesanan.forEach((p) => {
      const tgl = new Date(p.tanggal_pesan).toLocaleString("id-ID");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${p.kode_transaksi}</strong></td>
        <td>${tgl}</td>
        <td>${p.pemesan?.nama_lengkap || "-"}</td>
        <td>${p.pemesan?.no_telepon || "-"}</td>
        <td><strong>${formatRupiah(p.total_bayar)}</strong></td>
        <td><span class="badge badge-bebas">${p.status_pesanan}</span></td>
        <td><button class="btn btn-primary btn-sm" onclick="lihatStrukById(${p.id_pesanan})">Lihat Struk</button></td>
      `;
      tbody.appendChild(tr);
    });
  }
};

const lihatStrukById = (idPesanan) => {
  const pesanan = daftarPesanan.find((p) => p.id_pesanan === idPesanan);
  if (pesanan) tampilkanStruk(pesanan);
};

const tampilkanStruk = (pesanan) => {
  const tgl = new Date(pesanan.tanggal_pesan).toLocaleString("id-ID");
  const p = pesanan.pemesan || {};

  document.getElementById("struk-meta").innerHTML = `
    <p><strong>No. Transaksi:</strong> ${pesanan.kode_transaksi}</p>
    <p><strong>Tanggal:</strong> ${tgl}</p>
    <p><strong>Pasien/Pemesan:</strong> ${p.nama_lengkap}</p>
    <p><strong>No. Telepon:</strong> ${p.no_telepon}</p>
    <p><strong>Alamat:</strong> ${p.alamat}</p>
    ${p.catatan_resep ? `<p><strong>Catatan Resep:</strong> ${p.catatan_resep}</p>` : ""}
  `;

  const tbody = document.getElementById("struk-items");
  tbody.innerHTML = "";
  (pesanan.detail_pesanan || []).forEach((d) => {
    const namaObat = d.obat?.nama_obat || `Obat #${d.id_obat}`;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${namaObat}</td>
      <td>${d.jumlah}</td>
      <td>${formatRupiah(d.harga_saat_pesan)}</td>
      <td>${formatRupiah(d.subtotal)}</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("struk-total-box").innerHTML = `
    <span>TOTAL BAYAR</span>
    <span>${formatRupiah(pesanan.total_bayar)}</span>
  `;

  document.getElementById("modal-struk").classList.remove("hidden");
};

const tutupStruk = () => {
  document.getElementById("modal-struk").classList.add("hidden");
};

// Inisialisasi awal saat halaman dibuka
window.addEventListener("DOMContentLoaded", () => {
  loadObat();
  loadPemesan();
});