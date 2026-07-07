/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Bug, ClipboardList, CheckCircle2, ShieldAlert, Play, RotateCcw, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BugReportTicket } from "../../types";

const HIDDEN_BUGS = [
  {
    id: "bug-neg-qty",
    name: "Kuantitas Negatif diperbolehkan",
    desc: "Mengurangi jumlah item hingga kurang dari 1 (misal 0 atau negatif) membuat total belanja bernilai negatif, namun transaksi tetap sukses.",
    correctSeverity: "HIGH",
  },
  {
    id: "bug-empty-addr",
    name: "Alamat Kosong Tanpa Validasi",
    desc: "Mengosongkan alamat pengiriman tidak memicu error validasi, pesanan kosong bisa diproses.",
    correctSeverity: "MEDIUM",
  },
  {
    id: "bug-coupon-crash",
    name: "Kupon DISKON90 Merusak Kalkulasi",
    desc: "Memasukkan kupon DISKON90 memotong diskon 90% namun merusak kalkulasi total belanja menjadi bernilai minus (-Rp 30.000) yang tidak logis.",
    correctSeverity: "HIGH",
  },
  {
    id: "bug-invalid-email",
    name: "Format Email Tidak Divalidasi",
    desc: "Kolom email menerima teks apa saja (contoh: 'akbar_qa') tanpa format '@' atau domain, dan pesanan sukses dikirim.",
    correctSeverity: "LOW",
  },
  {
    id: "bug-va-crash",
    name: "Metode Pembayaran Virtual Account Crash",
    desc: "Memilih metode Virtual Account dan mengklik Bayar membuat layar checkout membeku / crash putih total (White Screen of Death).",
    correctSeverity: "CRITICAL",
  }
];

interface ManualSimulationProps {
  onSuccess: (pointsEarned: number) => void;
  completedBugs: string[];
  setCompletedBugs: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function ManualSimulation({ onSuccess, completedBugs, setCompletedBugs }: ManualSimulationProps) {
  // Mock E-Commerce form states
  const [nama, setNama] = useState("Akbar Faris");
  const [email, setEmail] = useState("akbar.faris92@gmail.com");
  const [alamat, setAlamat] = useState("Jl. Kebon Jeruk No. 12, Jakarta");
  const [qty, setQty] = useState(1);
  const [kupon, setKupon] = useState("");
  const [payment, setPayment] = useState("TRANSFER"); // TRANSFER, CREDIT_CARD, VA
  const [checkoutStatus, setCheckoutStatus] = useState<"IDLE" | "SUCCESS" | "CRASHED">("IDLE");
  const [orderId, setOrderId] = useState("");

  // Bug Report Form states
  const [selectedBugId, setSelectedBugId] = useState("");
  const [bugTitle, setBugTitle] = useState("");
  const [bugSeverity, setBugSeverity] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("LOW");
  const [bugSteps, setBugSteps] = useState("");
  const [bugExpected, setBugExpected] = useState("");
  const [bugActual, setBugActual] = useState("");

  const [loggedTickets, setLoggedTickets] = useState<BugReportTicket[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Price calculations
  const unitPrice = 50000;
  const deliveryFee = 10000;
  
  let discount = 0;
  if (kupon.trim().toUpperCase() === "DISKON90") {
    // BUG 3: Coupon code diskon90 behaves incorrectly causing total negative
    discount = qty * unitPrice * 0.9;
  } else if (kupon.trim().toUpperCase() === "DISKON10") {
    discount = qty * unitPrice * 0.1;
  }

  const subtotal = qty * unitPrice;
  const total = subtotal + deliveryFee - discount;

  const handleDecreaseQty = () => {
    // BUG 1: Allowed to go to negative or 0
    setQty(prev => prev - 1);
  };

  const handleIncreaseQty = () => {
    setQty(prev => prev + 1);
  };

  const handleResetEcom = () => {
    setNama("Akbar Faris");
    setEmail("akbar.faris92@gmail.com");
    setAlamat("Jl. Kebon Jeruk No. 12, Jakarta");
    setQty(1);
    setKupon("");
    setPayment("TRANSFER");
    setCheckoutStatus("IDLE");
    setOrderId("");
  };

  const handleCheckout = () => {
    // Trigger BUG 5: VA crash
    if (payment === "VA") {
      setCheckoutStatus("CRASHED");
      return;
    }

    setOrderId("ORD-" + Math.floor(100000 + Math.random() * 900000));
    setCheckoutStatus("SUCCESS");
  };

  const handleSubmitBugReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBugId) {
      setFeedbackMsg({ type: "error", text: "Silakan pilih modul bug yang Anda laporkan terlebih dahulu!" });
      return;
    }

    const selectedBugInfo = HIDDEN_BUGS.find(b => b.id === selectedBugId);
    if (!selectedBugInfo) return;

    // Validate Bug Report Quality
    let errorText = "";
    if (bugTitle.trim().length < 10) {
      errorText = "Judul Bug terlalu pendek. Berikan judul yang deskriptif (minimal 10 karakter).";
    } else if (bugSeverity !== selectedBugInfo.correctSeverity) {
      errorText = `Severity kurang tepat. Bug ini seharusnya bertingkat keparahan '${selectedBugInfo.correctSeverity}' karena dampaknya pada sistem.`;
    } else if (bugSteps.trim().split("\n").length < 2) {
      errorText = "Langkah reproduksi (Steps to Reproduce) kurang detail. Tuliskan langkah per langkah secara terperinci.";
    } else if (bugExpected.trim().length < 10) {
      errorText = "Tuliskan Hasil yang Diharapkan (Expected Result) dengan lebih jelas.";
    } else if (bugActual.trim().length < 10) {
      errorText = "Tuliskan Hasil Aktual (Actual Result) dengan jelas sesuai yang Anda temukan.";
    }

    if (errorText) {
      setFeedbackMsg({ type: "error", text: `[Review Senior QA] ❌ ${errorText}` });
      return;
    }

    // Success Report!
    const newTicket: BugReportTicket = {
      id: "BUG-" + Math.floor(1000 + Math.random() * 9000),
      title: bugTitle,
      description: `Steps:\n${bugSteps}\n\nExpected: ${bugExpected}\n\nActual: ${bugActual}`,
      severity: bugSeverity,
      stepsToReproduce: bugSteps,
      expectedResult: bugExpected,
      actualResult: bugActual,
      status: "APPROVED",
      reviewerFeedback: "Laporan luar biasa! Sangat terperinci dan mudah dipahami oleh tim pengembang."
    };

    setLoggedTickets(prev => [newTicket, ...prev]);
    
    if (!completedBugs.includes(selectedBugId)) {
      const updatedBugs = [...completedBugs, selectedBugId];
      setCompletedBugs(updatedBugs);
      
      if (updatedBugs.length === HIDDEN_BUGS.length) {
        onSuccess(150); // Bonus points
      }
    }

    setFeedbackMsg({ 
      type: "success", 
      text: `🎉 Laporan bug disetujui! Anda berhasil mengidentifikasi dan mendokumentasikan bug '${selectedBugInfo.name}' dengan sempurna.`
    });

    // Reset form fields
    setSelectedBugId("");
    setBugTitle("");
    setBugSeverity("LOW");
    setBugSteps("");
    setBugExpected("");
    setBugActual("");
  };

  const autofillTemplate = (bugId: string) => {
    setSelectedBugId(bugId);
    if (bugId === "bug-neg-qty") {
      setBugTitle("[Checkout] Kuantitas belanja bisa dikurangi hingga nilai negatif");
      setBugSeverity("HIGH");
      setBugSteps("1. Masuk ke halaman checkout belanja.\n2. Klik tombol minus (-) pada kuantitas produk.\n3. Kurangi terus hingga kuantitas bernilai 0 atau minus (misal: -2).\n4. Klik 'Bayar Sekarang'.");
      setBugExpected("Kuantitas produk tidak boleh kurang dari 1, dan tombol minus (-) harus dinonaktifkan ketika kuantitas mencapai 1.");
      setBugActual("Kuantitas produk berkurang menjadi negatif, total harga belanja menjadi bernilai minus (-Rp 40.000), dan transaksi checkout tetap berhasil dibuat.");
    } else if (bugId === "bug-empty-addr") {
      setBugTitle("[Checkout] Pesanan dapat dibuat meskipun alamat pengiriman dikosongkan");
      setBugSeverity("MEDIUM");
      setBugSteps("1. Buka halaman checkout.\n2. Kosongkan isian di kolom 'Alamat Pengiriman'.\n3. Klik tombol 'Bayar Sekarang'.");
      setBugExpected("Muncul validasi error merah berbunyi 'Alamat Pengiriman wajib diisi' dan tombol Bayar diblokir.");
      setBugActual("Pesanan berhasil diproses, order ID sukses diterbitkan meskipun kolom alamat pengiriman kosong tanpa peringatan.");
    } else if (bugId === "bug-coupon-crash") {
      setBugTitle("[Checkout] Penggunaan kupon DISKON90 merusak total kalkulasi menjadi negatif");
      setBugSeverity("HIGH");
      setBugSteps("1. Buka halaman checkout.\n2. Masukkan kode kupon 'DISKON90' di kolom kupon.\n3. Lihat kalkulasi diskon dan total belanja.");
      setBugExpected("Kupon memotong harga belanja sebanyak 90%, dan total belanja bernilai positif Rp 15.000.");
      setBugActual("Diskon dihitung Rp 45.000, tetapi total belanja dihitung menjadi negatif (-Rp 35.000) yang merugikan toko.");
    } else if (bugId === "bug-invalid-email") {
      setBugTitle("[Checkout] Kolom email menerima input teks acak tanpa validasi format email");
      setBugSeverity("LOW");
      setBugSteps("1. Buka halaman checkout.\n2. Masukkan teks biasa tanpa format email (contoh: 'akbar_qa') ke kolom Email.\n3. Klik 'Bayar Sekarang'.");
      setBugExpected("Muncul pesan validasi 'Format email tidak valid (harus mengandung @ dan domain)'.");
      setBugActual("Sistem memproses pesanan dengan sukses tanpa memvalidasi format email yang salah.");
    } else if (bugId === "bug-va-crash") {
      setBugTitle("[Checkout] Aplikasi membeku total (White Screen) saat memilih metode Virtual Account");
      setBugSeverity("CRITICAL");
      setBugSteps("1. Buka halaman checkout.\n2. Pada pilihan metode pembayaran, pilih 'Virtual Account'.\n3. Klik tombol 'Bayar Sekarang'.");
      setBugExpected("Sistem beralih ke halaman panduan transfer Virtual Account secara lancar.");
      setBugActual("Layar checkout mendadak berubah menjadi putih kosong (crash total) dan tombol browser membeku.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: The Buggy App Mockup */}
      <div className="lg:col-span-6 bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[600px]">
        {/* Header Applet Mock */}
        <div>
          <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-xs font-mono text-slate-400 ml-2">https://toko-serba-qa.id/checkout</span>
            </div>
            <button 
              onClick={handleResetEcom}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition flex items-center gap-1 text-xs"
              title="Reset Simulasi Aplikasi"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset App
            </button>
          </div>

          <div className="text-center mb-5">
            <h3 className="font-sans font-bold text-lg text-white">🛍️ Toko Online QA Serba-Ada</h3>
            <p className="text-xs text-slate-400">Silakan tes halaman checkout di bawah ini dan temukan 5 bug!</p>
          </div>

          {checkoutStatus === "CRASHED" ? (
            <div className="bg-white text-slate-800 p-8 rounded-lg text-center my-8 shadow-inner animate-pulse">
              <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-3" />
              <h4 className="text-xl font-bold text-red-600 font-mono">Error 500: Stack Overflow</h4>
              <p className="text-sm mt-1 text-slate-600">TypeError: Cannot read properties of undefined (reading 'va_provider_code')</p>
              <p className="text-xs mt-4 text-slate-400 bg-slate-100 p-2 rounded">Aplikasi Rusak (Crash). Gunakan tombol reset di kanan atas untuk menyegarkan halaman.</p>
            </div>
          ) : checkoutStatus === "SUCCESS" ? (
            <div className="bg-slate-800 border border-emerald-500/30 p-6 rounded-lg text-center my-8">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-white">Transaksi Berhasil!</h4>
              <p className="text-xs text-slate-300 mt-1">Terima kasih atas pesanan Anda. Pesanan Anda sedang kami proses.</p>
              
              <div className="mt-4 p-3 bg-slate-900 rounded text-left font-mono text-xs text-slate-300 border border-slate-700">
                <div>Order ID: <span className="text-yellow-400">{orderId}</span></div>
                <div>Nama: {nama}</div>
                <div>Email: {email}</div>
                <div>Alamat: {alamat || <span className="text-red-400 italic">[KOSONG]</span>}</div>
                <div>Jumlah: {qty} unit</div>
                <div>Total Bayar: <span className="text-emerald-400 font-bold">Rp {total.toLocaleString("id-ID")}</span></div>
              </div>

              <button 
                onClick={() => setCheckoutStatus("IDLE")}
                className="mt-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-lg font-medium transition"
              >
                Belanja Lagi
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Product Info Card */}
              <div className="bg-slate-800 p-3 rounded-lg flex items-center justify-between border border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-700 rounded-md flex items-center justify-center text-lg">💡</div>
                  <div>
                    <h5 className="text-xs font-bold text-white">Buku Pintar QA Mastery Edition</h5>
                    <p className="text-[10px] text-slate-400">Rp {unitPrice.toLocaleString("id-ID")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleDecreaseQty}
                    className="w-6 h-6 rounded-md bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center text-xs"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs text-white font-mono">{qty}</span>
                  <button 
                    onClick={handleIncreaseQty}
                    className="w-6 h-6 rounded-md bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center text-xs"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Nama Lengkap</label>
                  <input 
                    type="text" 
                    value={nama} 
                    onChange={e => setNama(e.target.value)}
                    className="w-full bg-slate-800 text-xs text-white border border-slate-700 rounded p-2 focus:outline-none focus:border-slate-500" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Email Penerima</label>
                  <input 
                    type="text" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-slate-800 text-xs text-white border border-slate-700 rounded p-2 focus:outline-none focus:border-slate-500" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Alamat Pengiriman</label>
                <textarea 
                  value={alamat} 
                  onChange={e => setAlamat(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-800 text-xs text-white border border-slate-700 rounded p-2 focus:outline-none focus:border-slate-500 resize-none" 
                  placeholder="Masukkan alamat pengiriman lengkap..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Kode Kupon</label>
                  <input 
                    type="text" 
                    value={kupon} 
                    onChange={e => setKupon(e.target.value)}
                    placeholder="Contoh: DISKON10"
                    className="w-full bg-slate-800 text-xs text-white border border-slate-700 rounded p-2 focus:outline-none focus:border-slate-500" 
                  />
                  <span className="text-[9px] text-slate-400 mt-1 block">Petunjuk: Coba juga kupon <span className="text-yellow-400 font-mono">DISKON90</span></span>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Metode Pembayaran</label>
                  <select 
                    value={payment} 
                    onChange={e => setPayment(e.target.value)}
                    className="w-full bg-slate-800 text-xs text-white border border-slate-700 rounded p-2 focus:outline-none focus:border-slate-500"
                  >
                    <option value="TRANSFER">Transfer Bank Mandiri</option>
                    <option value="CREDIT_CARD">Kartu Kredit Visa/MC</option>
                    <option value="VA">Virtual Account (Instan)</option>
                  </select>
                </div>
              </div>

              {/* Price Calculation details */}
              <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 space-y-1 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({qty} item):</span>
                  <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Ongkos Kirim:</span>
                  <span>Rp {deliveryFee.toLocaleString("id-ID")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-red-400">
                    <span>Diskon:</span>
                    <span>-Rp {discount.toLocaleString("id-ID")}</span>
                  </div>
                )}
                <div className="border-t border-slate-700 my-2 pt-2 flex justify-between font-bold text-white text-sm">
                  <span>Total Bayar:</span>
                  <span className={total < 0 ? "text-red-400" : "text-emerald-400"}>
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <button 
                onClick={handleCheckout}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 rounded-lg transition tracking-wide cursor-pointer"
              >
                Bayar Sekarang
              </button>
            </div>
          )}
        </div>

        {/* Bug checklist at the bottom of simulator */}
        <div className="mt-6 border-t border-slate-700 pt-4 bg-slate-950/40 -mx-5 -mb-5 p-5">
          <h4 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5 text-yellow-400" />
            Misi: Temukan 5 Bug Tersembunyi ({completedBugs.length}/5)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
            {HIDDEN_BUGS.map(bug => {
              const found = completedBugs.includes(bug.id);
              return (
                <div 
                  key={bug.id} 
                  onClick={() => autofillTemplate(bug.id)}
                  className={`flex items-center gap-2 p-2 rounded text-[11px] border cursor-pointer transition ${
                    found 
                      ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300" 
                      : "bg-slate-850 border-slate-800 text-slate-400 hover:border-slate-600 hover:bg-slate-800"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                    found ? "border-emerald-500 text-emerald-400 bg-emerald-500/10" : "border-slate-600 text-slate-500"
                  }`}>
                    {found ? "✓" : ""}
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-semibold block truncate">{bug.name}</span>
                    <span className="text-[9px] text-slate-500 truncate block">Klik untuk isi template tiket</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Bug Logger System */}
      <div className="lg:col-span-6 flex flex-col space-y-6">
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
            <Bug className="w-5 h-5 text-red-400" />
            <h3 className="font-sans font-bold text-white text-base">Jira Bug Tracker (Mock Platform)</h3>
          </div>

          <form onSubmit={handleSubmitBugReport} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">1. Pilih Bug yang Ditemukan</label>
              <select 
                value={selectedBugId} 
                onChange={e => autofillTemplate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-slate-500"
              >
                <option value="">-- Pilih bug yang berhasil Anda temukan --</option>
                {HIDDEN_BUGS.map(bug => (
                  <option key={bug.id} value={bug.id}>
                    {completedBugs.includes(bug.id) ? "🟢 [Dilaporkan] " : "🔴 [Belum Dilaporkan] "} {bug.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Judul Laporan Bug (Bug Title)</label>
                <input 
                  type="text" 
                  value={bugTitle}
                  onChange={e => setBugTitle(e.target.value)}
                  placeholder="Misal: [Checkout] Tombol tidak merespon saat diklik..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Severity</label>
                <select 
                  value={bugSeverity}
                  onChange={e => setBugSeverity(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Langkah untuk Mereproduksi (Steps to Reproduce)</label>
              <textarea 
                rows={3}
                value={bugSteps}
                onChange={e => setBugSteps(e.target.value)}
                placeholder="Tulis urutan langkah pemicu bug, pisahkan dengan baris baru (Enter)..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none font-mono"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Hasil yang Diharapkan (Expected)</label>
                <textarea 
                  rows={2}
                  value={bugExpected}
                  onChange={e => setBugExpected(e.target.value)}
                  placeholder="Tulis perilaku yang seharusnya benar menurut analisis spesifikasi..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Hasil Aktual saat Ini (Actual)</label>
                <textarea 
                  rows={2}
                  value={bugActual}
                  onChange={e => setBugActual(e.target.value)}
                  placeholder="Tulis kerusakan apa yang nyata terjadi pada aplikasi..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {feedbackMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }} 
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-lg text-xs font-medium ${
                  feedbackMsg.type === "success" 
                    ? "bg-emerald-950/50 border border-emerald-500/30 text-emerald-300" 
                    : "bg-red-950/50 border border-red-500/30 text-red-300"
                }`}
              >
                {feedbackMsg.text}
              </motion.div>
            )}

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-2 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Kirim Tiket Laporan & Validasi
            </button>
          </form>
        </div>

        {/* List of Approved/Logged Tickets */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-xl flex-1 flex flex-col justify-between min-h-[250px]">
          <div>
            <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
              📋 Tiket Laporan Terkirim ({loggedTickets.length})
            </h4>
            
            {loggedTickets.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-30 text-slate-400" />
                Belum ada tiket bug yang disetujui. Silakan temukan bug dan laporkan dengan benar untuk dipasang di sini.
              </div>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                <AnimatePresence>
                  {loggedTickets.map(ticket => (
                    <motion.div 
                      key={ticket.id}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-3 bg-slate-800 border border-slate-700 rounded-lg text-xs"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-blue-400 font-bold bg-blue-950/40 px-1.5 py-0.5 rounded border border-blue-900/30">{ticket.id}</span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          ticket.severity === "CRITICAL" ? "bg-red-950 text-red-400 border border-red-900" :
                          ticket.severity === "HIGH" ? "bg-orange-950 text-orange-400 border border-orange-900" :
                          ticket.severity === "MEDIUM" ? "bg-yellow-950 text-yellow-400 border border-yellow-900" :
                          "bg-slate-700 text-slate-300"
                        }`}>
                          SEVERITY: {ticket.severity}
                        </span>
                      </div>
                      <h5 className="font-semibold text-white mt-1.5">{ticket.title}</h5>
                      <div className="bg-slate-900/50 p-2 rounded mt-2 border border-slate-700/50 text-[11px] text-slate-300 space-y-1">
                        <div><strong className="text-slate-400">Steps:</strong> <p className="whitespace-pre-line text-slate-400 font-mono text-[10px] bg-slate-950/60 p-1.5 rounded mt-0.5">{ticket.stepsToReproduce}</p></div>
                        <div><strong className="text-slate-400">Expected:</strong> {ticket.expectedResult}</div>
                        <div><strong className="text-slate-400">Actual:</strong> {ticket.actualResult}</div>
                      </div>
                      <div className="mt-2 text-[10px] text-emerald-400 bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                        <strong>Feedback Senior QA:</strong> {ticket.reviewerFeedback}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {completedBugs.length === HIDDEN_BUGS.length && (
            <motion.div 
              initial={{ scale: 0.9 }} 
              animate={{ scale: 1 }}
              className="mt-4 bg-emerald-950/40 border border-emerald-500 text-emerald-300 p-3 rounded-lg text-center"
            >
              <h5 className="font-bold text-xs">🎉 Selamat! Misi Simulasi Pemula Selesai</h5>
              <p className="text-[10px] text-emerald-400 mt-0.5">Anda berhasil melaporkan seluruh 5 bug fungsional dengan kualitas laporan standar industri.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
