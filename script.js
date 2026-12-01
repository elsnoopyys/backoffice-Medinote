/* =====================================================================
   MEDINOTE ADMIN – script.js   (CATATAN UNTUK PRESENTASI)
   ---------------------------------------------------------------------
   LEGENDA PENANDA:
   [C] CREATE = tambah data   [R] READ = tampil/cari/filter
   [U] UPDATE = ubah data     [D] DELETE = hapus data
   ★ = bagian yang enak dijelaskan saat presentasi
   ---------------------------------------------------------------------
   PETA FILE:
   1. UTIL    – fungsi bantu, ikon SVG, localStorage        (baris awal)
   2. DATA    – data contoh (seed) pengguna, jadwal, riwayat
   3. HALAMAN – Dashboard, Data Pengguna, Jadwal, Riwayat
   4. ROUTER  – sidebar + topbar dibuat 1x untuk semua halaman (paling bawah)
   CRUD LENGKAP ada di: Data Pengguna & Jadwal Minum Obat
   ===================================================================== */
/* ================= UTIL ================= */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* ★ PENYIMPANAN: localStorage browser dipakai sebagai 'database' sederhana.
   Data tetap ada walau halaman di-refresh. */
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const P={grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
userplus:'<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
history:'<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/><polyline points="12 7 12 12 15 14"/>',
search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',plus:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>',
clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',check:'<polyline points="20 6 9 17 4 12"/>',checkc:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
sun:'<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.2" y1="4.2" x2="5.6" y2="5.6"/><line x1="18.4" y1="18.4" x2="19.8" y2="19.8"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.2" y1="19.8" x2="5.6" y2="18.4"/><line x1="18.4" y1="5.6" x2="19.8" y2="4.2"/>',
moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',pause:'<circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/>',
play:'<polygon points="5 3 19 12 5 21 5 3"/>',trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',repeat:'<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
chev:'<polyline points="6 9 12 15 18 9"/>',arrow:'<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',trend:'<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
send:'<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',alert:'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',pill:'<path d="M10.5 20.5l10-10a4.95 4.95 0 0 0-7-7l-10 10a4.95 4.95 0 0 0 7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/>',
activity:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',hourg:'<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',filter:'<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>'};
const ic=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]||''}</svg>`;
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const todayStr=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')} ${MON[d.getMonth()]} ${d.getFullYear()}`};
const ini=n=>n.replace(/^(dr\.|Bpk\.|Ibu)\s*/i,'').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%4;
const av=(n,s=40)=>`<span class="av c${hue(n)}" style="width:${s}px;height:${s}px">${ini(n)}</span>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2300)};
/* ★ EKSPOR: tabel di layar diubah jadi file CSV lalu diunduh */
const saveFile=(name,text,type='text/csv')=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type}));a.download=name;a.click()};
const csvOf=t=>[...t.rows].map(r=>[...r.cells].map(c=>'"'+c.innerText.replace(/\s+/g,' ').trim().replace(/"/g,'""')+'"').join(',')).join('\n');
const exportTable=name=>{const t=$('#view table');t?saveFile(name,csvOf(t)):toast('Tidak ada tabel');toast('Data diunduh: '+name)};
const pager=(info,pages)=>`<div class="pg"><span>${info}</span><div><button>‹</button>${pages.map((p,i)=>`<button class="${i?'':'on'}">${p}</button>`).join('')}<button>›</button></div></div>`;
const hd=(crumb,title,sub,acts,badge='')=>`<section class="hd"><div>${crumb?`<div class="crumb">${crumb}</div>`:''}<h1>${title}${badge}</h1><p>${sub}</p></div><div class="acts">${acts}</div></section>`;
const bt=(t,cls='',a='')=>`<button class="bt ${cls}" ${a}>${t}</button>`;
const kpL=(l,v,u,ico,tone,foot,badge)=>`<div class="kp ${tone}"><div class="row"><span class="ib ${tone}">${ic(ico,20)}</span>${badge||''}</div><small>${l}</small><div class="kv">${v}<span>${u}</span></div><div class="kf">${foot}</div></div>`;
const kpR=(l,v,u,ico,tone,foot)=>`<div class="kp ${tone}"><div class="row" style="align-items:flex-start"><div><small>${l}</small><div class="kv">${v}<span>${u}</span></div></div><span class="ib ${tone}">${ic(ico,20)}</span></div><div class="kf">${foot}</div></div>`;
const sel=(id,opts)=>`<select id="${id}">${opts.map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select>`;

/* ================= DATA ================= */
/* ★ DATA AWAL (SEED): isi pertama saat localStorage masih kosong */
const seedUsers=[
 {id:'MED-0921',n:'Budi Santoso',g:'L',u:54,em:'budi.santoso@email.com',wa:'+62 812-3456-7890',tgl:'14 Jan 2024',st:'Aktif',nik:'3271040101700921',dx:['Hipertensi Primer']},
 {id:'MED-1048',n:'Siti Rahmawati',g:'P',u:46,em:'siti.rahma@email.com',wa:'+62 813-7890-1234',tgl:'02 Feb 2024',st:'Aktif',nik:'3171045202781048',dx:['Diabetes Melitus Tipe 2']},
 {id:'MED-0412',n:'Hendra Gunawan',g:'L',u:68,em:'hendra.g@email.com',wa:'+62 811-2345-6789',tgl:'18 Nov 2023',st:'Perlu Verifikasi',nik:'3201041803560412',dx:['Pasca Percutaneous Coronary']},
 {id:'MED-2281',n:'Dewi Anggraini',g:'P',u:31,em:'dewi.anggraini@email.com',wa:'+62 856-9012-3456',tgl:'10 Mar 2024',st:'Aktif',nik:'3174045003932281',dx:['Dislipidemia']},
 {id:'MED-3309',n:'Ahmad Fauzan',g:'L',u:28,em:'ahmad.fauzan@email.com',wa:'+62 878-1122-3344',tgl:'25 Apr 2024',st:'Aktif',nik:'3275042504963309',dx:['Demam Pasca-Op']},
 {id:'MED-4102',n:'Ratna Sari',g:'P',u:62,em:'ratnasari62@email.com',wa:'+62 812-9988-7766',tgl:'05 Mei 2024',st:'Nonaktif',nik:'3173044505624102',dx:['Hipertensi Grade II']}];
const seedJadwal=[
 {id:1,uid:'MED-0921',n:'Budi Santoso',meta:'ID: MED-0921 • Pria, 54 th',obat:'Amlodipine Besylate',bentuk:'Tablet Oral',dosis:'5 mg (1 Tablet)',jam:'08:00',frek:'1x Sehari',pet:'Sesudah Makan',st:'Aktif'},
 {id:2,uid:'MED-1140',n:'Siti Rahmawati',meta:'ID: MED-1140 • Wanita, 48 th',obat:'Metformin HCI',bentuk:'Tablet Lepas Lambat',dosis:'500 mg (1 Tablet)',jam:'13:00',frek:'2x Sehari',pet:'Saat Makan (Bersama Suapan)',st:'Aktif'},
 {id:3,uid:'MED-0834',n:'Hendra Gunawan',meta:'ID: MED-0834 • Pria, 32 th',obat:'Amoxicillin Trihydrate',bentuk:'Kapsul Oral',dosis:'500 mg (1 Kapsul)',jam:'07:30',frek:'3x Sehari (Tiap 8 Jam)',pet:'Antibiotik (Harus Dihabiskan)',abx:1,st:'Aktif'},
 {id:4,uid:'MED-2045',n:'Dewi Anggraini',meta:'ID: MED-2045 • Wanita, 61 th',obat:'Atorvastatin Calcium',bentuk:'Film-coated Tablet',dosis:'20 mg (1 Tablet)',jam:'21:00',frek:'1x Sehari',pet:'Sebelum Tidur Malam',st:'Aktif'},
 {id:5,uid:'MED-0455',n:'Ahmad Fauzan',meta:'ID: MED-0455 • Pria, 28 th',obat:'Paracetamol',bentuk:'Kaplet Oral',dosis:'500 mg (1 Kaplet)',jam:'12:30',frek:'Bila Perlu (PRN)',pet:'Saat Demam/Nyeri, Max 3x',st:'Ditunda'},
 {id:6,uid:'MED-3319',n:'Ratna Sari',meta:'ID: MED-3319 • Wanita, 52 th',obat:'Candesartan Cilexetil',bentuk:'Tablet Oral',dosis:'8 mg (1 Tablet)',jam:'08:00',frek:'1x Sehari (30 Hari)',pet:'Pagi Hari Bersama Air Putih',st:'Selesai Siklus'}];
const sesiOf=j=>{const h=+j.slice(0,2)+(+j.slice(3)/60);return h<11?'Pagi':h<16?'Siang':h<19.5?'Sore':'Malam'};
const riwayat=[
 {n:'Budi Santoso',id:'MED-0921',dx:'Hipertensi',obat:'Amlodipine 5mg',ds:'1x Sehari (Pagi)',jd:'24 Okt, 08:00 WIB',log:'24 Okt, 08:05 WIB',lg:'+5 menit (Normal)',st:'Sudah Diminum',cat:'Foto blister terlampir (AI Validated)',a:'ok'},
 {n:'Siti Rahmawati',id:'MED-0844',dx:'Diabetes Melitus',obat:'Metformin 500mg',ds:'2x Sehari (Siang, Malam)',jd:'24 Okt, 13:00 WIB',log:'',st:'Belum Diminum',cat:'Menunggu konfirmasi siang pasien',a:'ingat'},
 {n:'Hendra Gunawan',id:'MED-0719',dx:'Infeksi Akut',obat:'Amoxicillin 500mg',ds:'3x Sehari (Tiap 8 Jam)',jd:'24 Okt, 07:30 WIB',log:'Terlewat >3 Jam',lg:'Batas toleransi habis',st:'Terlewat',cat:'Butuh follow-up perawat bangsal',a:'esk'},
 {n:'Dewi Anggraini',id:'MED-0612',dx:'Dislipidemia',obat:'Atorvastatin 20mg',ds:'1x Sehari (Malam hari)',jd:'23 Okt, 21:00 WIB',log:'23 Okt, 21:10 WIB',lg:'+10 menit (Toleransi)',st:'Sudah Diminum',cat:'Konfirmasi mandiri via mobile app',a:'more'},
 {n:'Ahmad Fauzan',id:'MED-0553',dx:'Demam Pasca-Op',obat:'Paracetamol 500mg',ds:'Bila demam / 3x sehari',jd:'24 Okt, 12:30 WIB',log:'24 Okt, 12:38 WIB',lg:'+8 menit',st:'Sudah Diminum',cat:'Gejala demam membaik (Suhu 36.8°C)',a:'more'},
 {n:'Ratna Sari',id:'MED-0428',dx:'Hipertensi Grade II',obat:'Candesartan 8mg',ds:'1x Sehari (Pagi)',jd:'24 Okt, 08:00 WIB',log:'Terlewat >4 Jam',lg:'Alarm diabaikan',st:'Terlewat',cat:'Pasien tidak merespon alarm & telepon',a:'wali'}];
const stPill=s=>s==='Sudah Diminum'?'<span class="pl dot">Sudah Diminum</span>':s==='Belum Diminum'?'<span class="pl dot" style="background:#dbeafe">Belum Diminum</span>':'<span class="pl dot r">Terlewat</span>';

/* ================= HALAMAN 1: DASHBOARD =================
   ★ Hanya [R] READ: kartu ringkasan, grafik batang (ganti Harian/Mingguan/Bulanan),
     donut kepatuhan, tabel aktivitas dengan filter status. */
const dashRows=[
 ['Budi Santoso','USR-0921 • 54 Thn','Amlodipine 5mg','1x Sehari (Hipertensi)','sun','08:00 WIB (Pagi)','Sudah Diminum','Hari ini, 08:05 WIB',''],
 ['Siti Rahmawati','USR-1048 • 46 Thn','Metformin 500mg','2x Sehari (Diabetes Melitus)','sun','13:00 WIB (Siang)','Belum Diminum','Menunggu konfirmasi pasien','ingat'],
 ['Hendra Gunawan','USR-0412 • 68 Thn','Amoxicillin 500mg','3x Sehari (Pasca Bedah)','bell','07:30 WIB (Pagi)','Terlewat','Terlewat > 3 jam (07:30 WIB)','hub'],
 ['Dewi Anggraini','USR-2281 • 31 Thn','Atorvastatin 20mg','1x Sehari (Dislipidemia)','moon','21:00 WIB (Malam)','Sudah Diminum','Kemarin, 21:10 WIB',''],
 ['Ahmad Fauzan','USR-3309 • 28 Thn','Paracetamol 500mg','Bila Perlu (Analgesik / Demam)','sun','12:30 WIB (Siang)','Sudah Diminum','Hari ini, 12:38 WIB','']];
const dashBars={Harian:[['Pagi',94],['Siang',87],['Sore',90],['Malam',95]],Mingguan:[['Senin',91],['Selasa',88],['Rabu',94],['Kamis',89],['Jumat',92],['Sabtu',86],['Minggu (Hari Ini)',93]],Bulanan:[['Minggu 1',90],['Minggu 2',91],['Minggu 3',89],['Minggu 4',92]]};
const pages={};
pages.dash=()=>`
${hd('', 'Dashboard','Selamat Datang, Admin! Berikut ringkasan kepatuhan terapi obat dan distribusi jadwal pasien per hari ini, 24 Oktober 2024.',bt(ic('download',16)+' Unduh Laporan','','data-csv="laporan-dashboard.csv"')+bt(ic('plus',16)+' + Tambah Jadwal Baru','p','data-go="jadwal"'),'<span class="pl dot" style="font-size:11px;font-weight:600">Live Sinkronisasi</span>')}
<section class="grid g4">
${kpR('Total Pengguna','12.480','Pasien','users','','<span class="pl">↗ +8.4%</span><span>dibandingkan bulan lalu</span>')}
${kpR('Total Jadwal Obat','38.650','Jadwal','clock','','<span>● 3.240 jadwal aktif hari ini</span><a data-go="jadwal">Lihat Kalender</a>')}
${kpR('Obat Telah Diminum','34.120','(88.3%)','checkc','','<span class="pl">↑ +4.1% kepatuhan</span><span>Target tercapai >85%</span>')}
${kpR('Jadwal Terlewat','4.530','(11.7%)','bell','red','<span class="pl">↘ -2.3% perbaikan</span><span>Insiden menurun</span>')}</section>
<section class="split2" style="grid-template-columns:minmax(0,1fr) 340px">
<div class="card"><div class="row" style="align-items:flex-start;flex-wrap:wrap"><div><h2>Grafik Aktivitas Konsumsi Obat</h2><p class="mut" style="margin:4px 0 0;max-width:340px">Perbandingan obat diminum tepat waktu dan jadwal terlewat selama 7 hari terakhir.</p></div><div class="seg" id="dseg">${['Harian','Mingguan','Bulanan'].map(t=>`<button class="${t==='Mingguan'?'on':''}">${t}</button>`).join('')}</div></div>
<div class="row" style="margin:16px 0 30px;font-size:12px;font-weight:600;flex-wrap:wrap"><span style="display:flex;gap:18px"><span>● <span style="color:var(--blue)">Obat Diminum (Tepat Waktu)</span></span><span style="color:var(--blue2)">● <span style="color:var(--txt)">Jadwal Terlewat</span></span></span><span style="color:var(--blue)">${ic('checkc',14)} Rata-rata 90.4% Kepatuhan</span></div>
<div id="dchart"></div><div class="note">${ic('info',16)}<div>Puncak keterlambatan tertinggi tercatat setiap akhir pekan pukul 07:00 - 09:00 WIB.<a data-toast="Membuka analisis kohort pasien">Analisis Kohort Pasien ›</a></div></div></div>
<div class="card"><div class="row" style="align-items:flex-start"><h2>Ringkasan Kepatuhan Hari Ini</h2><button class="ic">${ic('more')}</button></div>
<div class="donut" style="background:conic-gradient(#0a5cb3 0 82%,#4aa3ff 82% 89%,#fcd5d5 89% 100%)"><div><span>89.2%<span class="dlab">KEPATUHAN TOTAL</span></span></div></div>
<div class="lg"><span>Tepat Waktu</span><b>2.840 <small class="mut" style="display:inline;font-weight:500">(82%)</small></b></div><div class="lg l"><span>Terlambat Konfirmasi</span><b>250 <small class="mut" style="display:inline;font-weight:500">(7%)</small></b></div><div class="lg r"><span>Terlewat / Alpha</span><b>375 <small class="mut" style="display:inline;font-weight:500">(11%)</small></b></div>
<p class="crumb" style="margin:18px 0 8px">Kategori Terapi Terbanyak</p><div class="tags">${['Hipertensi (38%)','Diabetes Melitus (27%)','Antibiotik (18%)','Multivitamin (17%)'].map(t=>`<span class="tag">${t}</span>`).join('')}</div>
${bt('Kirim Peringatan Massal '+ic('send',15),'l','data-toast="Peringatan massal dikirim ke 625 pasien"')}</div></section>
<section class="card tbc"><div class="th"><div><h2>Aktivitas Konsumsi Obat Terbaru</h2><p class="mut" style="margin-top:4px;font-size:13px">Pemantauan real-time rekam kepatuhan pasien berdasarkan jadwal medis terkonfirmasi.</p></div><div class="acts">${sel('dst',['Semua Status','Sudah Diminum','Belum Diminum','Terlewat']).replace('<select','<select class="bt"')}<a class="bt l" data-go="riwayat">Lihat Semua ${ic('arrow',15)}</a></div></div>
<div class="tw"><table><thead><tr><th>Nama Pengguna</th><th>Nama Obat & Dosis</th><th>Jadwal Minum</th><th>Status Kepatuhan</th><th>Waktu Konfirmasi</th><th></th></tr></thead><tbody id="dbody"></tbody></table></div>${pager('Menampilkan 1 - 5 dari <b>1.280</b> aktivitas tercatat',[1,2,3,'…',256])}</section>`;
function iniDash(){
  const draw=k=>{$('#dchart').innerHTML=`<div class="bars">${dashBars[k].map(([l,v])=>`<div class="bc"><div class="bp"><b style="height:${v*1.9}px"><i>${v}%</i></b><u style="height:${(100-v)*2.2}px"></u></div></div>`).join('')}</div><div class="bl">${dashBars[k].map(([l])=>`<span style="${l.includes('Hari Ini')?'color:var(--blue);font-weight:700':''}">${l}</span>`).join('')}</div>`};
  draw('Mingguan');$('#dseg').onclick=e=>{if(e.target.tagName!=='BUTTON')return;$$('button',e.currentTarget).forEach(b=>b.classList.remove('on'));e.target.classList.add('on');draw(e.target.textContent)};
  const rows=()=>{const f=$('#dst').value;$('#dbody').innerHTML=dashRows.filter(r=>f==='Semua Status'||r[6]===f).map(r=>`<tr><td><div class="nm">${av(r[0],36)}<div><b>${r[0]}</b><small class="mono" style="color:var(--mut)">${r[1]}</small></div></div></td><td><b>${r[2]}</b><small>${r[3]}</small></td>
  <td><span style="display:flex;gap:8px;align-items:center;${r[6]==='Terlewat'?'color:var(--red)':''}"><span style="color:var(--blue)">${ic(r[4],16)}</span>${r[5]}</span></td><td>${stPill(r[6])}</td><td ${r[6]==='Terlewat'?'style="color:var(--red)"':''}>${r[7]}</td>
  <td>${r[8]==='ingat'?bt(ic('bell',13)+' Kirim Pengingat','p sm',`data-toast="Pengingat dikirim ke ${r[0]}"`):r[8]==='hub'?bt(ic('phone',13)+' Hubungi','rd sm',`data-toast="Menghubungi ${r[0]}…"`):''}</td></tr>`).join('')||'<tr><td colspan="6">Tidak ada data.</td></tr>'};
  $('#dst').onchange=rows;rows();
}

/* ================= HALAMAN 2: DATA PENGGUNA =================
   ★ CRUD LENGKAP: [C] formulir kanan, [R] tabel kiri, [U] ikon pensil, [D] ikon sampah */
pages.pengguna=()=>`
${hd('Klinik Sentral > <b>Manajemen Pasien</b>','Data Pengguna','Kelola akun pasien terdaftar, verifikasi identitas, dan status kepesertaan medis.',bt(ic('download',16)+' Ekspor Data','','id="bExp"')+bt(ic('userplus',16)+' + Tambah Pengguna Baru','p','id="bNew"'))}
<section class="grid g4">
${kpL('Total Pengguna Terdaftar','12.480','Pasien','users','','<span class="bar"><i style="width:78%"></i></span><span>78% target</span>','<span class="pl">↗ +124 mgg ini</span>')}
${kpL('Pasien Aktif Terapi','10.825','Orang','activity','','<span class="bar"><i style="width:87%"></i></span><span>Terkontrol</span>','<span class="pl m">86.7% aktif</span>')}
${kpL('Pasien Baru (Bulan Ini)','412','Pasien','userplus','dark','<span>Target: 380 Pasien</span><a style="color:var(--blue);font-weight:700">Tercapai 108%</a>','<span class="pl">↑ +12% MoM</span>')}
${kpL('Butuh Verifikasi NIK','28','Pengguna','alert','red','<span>Prioritas Validasi BPJS</span><a id="bTinjau">Tinjau →</a>','<span class="pl r">Perlu Tindakan</span>')}</section>
<section class="split"><div style="display:flex;flex-direction:column;gap:22px;min-width:0">
<div class="card"><div class="fl"><div class="in">${ic('search',16)}<input id="fq" placeholder="Cari nama pasien, NIK, atau email..."></div>${sel('fk',[['','Semua Kategori Usia'],['anak','Anak (<18)'],['dewasa','Dewasa (18–59)'],['lansia','Lansia (≥60)']])}${sel('fs',[['','Semua Status'],'Aktif','Perlu Verifikasi','Nonaktif'])}${sel('fo',[['baru','Urutkan: Terbaru'],['nama','Urutkan: Nama A–Z'],['usia','Urutkan: Usia']])}</div></div>
<div class="card tbc"><div class="th" style="background:#eef4fc"><h2>${ic('users',20)} Daftar Pengguna Terdaftar</h2><span class="pl" id="uTot"></span></div>
<div class="tw"><table><thead><tr><th>No.</th><th>Nama Pengguna & Identitas</th><th>Kontak & Email</th><th>Tgl. Bergabung</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="ubody"></tbody></table></div><div id="uinfo"></div></div></div>
<div style="display:flex;flex-direction:column;gap:22px"><div class="card"><div class="row" style="align-items:flex-start;margin-bottom:18px"><div style="display:flex;gap:10px"><span style="color:var(--blue);margin-top:4px">${ic('userplus',22)}</span><div><h2 style="line-height:1.2">Formulir Tambah / Edit</h2><p class="mut" style="font-size:12px;margin-top:4px">Pendaftaran identitas rekam medis pasien</p></div></div><span class="pl" id="fBadge" style="font-size:10px">BARU</span></div>
<form id="frm" autocomplete="off"><div class="fld"><label>Nama Lengkap Pasien <em>*</em></label><input id="f_n" required></div><div class="fld"><label>NIK / Nomor KTP (16 Digit) <em>*</em></label><input id="f_nik" inputmode="numeric" maxlength="16" required></div>
<div class="f2"><div class="fld"><label>Tgl. Lahir <em>*</em></label><input id="f_tgl" type="date" required></div><div class="fld"><label>Jenis Kelamin <em>*</em></label><select id="f_g"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div></div>
<div class="f2"><div class="fld"><label>Email Aktif <em>*</em></label><input id="f_em" type="email" required></div><div class="fld"><label>No. WhatsApp <em>*</em></label><input id="f_wa" required></div></div>
<div class="fld"><label>Riwayat Diagnosa Utama</label><div class="tags" id="ftags"></div><input id="f_dx" placeholder="+ Tambah diagnosa klinis lainnya... (Enter)"></div>
<div class="row" style="gap:12px"><button type="button" class="bt" id="bBatal" style="background:#eef4fc;box-shadow:none">Batal</button><button class="bt p" style="flex:1;justify-content:center">${ic('save',16)} Simpan Data Pengguna</button></div></form></div>
<div class="card" style="display:flex;gap:14px"><span class="ib red" style="width:44px;height:44px">${ic('shield',20)}</span><div><b>Validasi NIK Dukcapil</b><p class="mut" style="font-size:12.5px;line-height:1.5;margin:6px 0 12px">Terdapat 28 data pasien dengan NIK belum terverifikasi sistem pusat BPJS Kesehatan. Segera sinkronisasi otomatis.</p><div class="row" style="justify-content:flex-start;gap:14px">${bt('Sinkronkan Sekarang','p sm','id="bSync"')}<a style="color:var(--blue);font-weight:600;font-size:12px;cursor:pointer" data-toast="Membuka log validasi">Lihat Log →</a></div></div></div></div></section>`;
function iniPengguna(){
  let users=store.get('mn_users',seedUsers),edit=null,tags=[];
  const save=()=>store.set('mn_users',users),F=id=>$('#'+id);
  const drawTags=()=>{F('ftags').innerHTML=tags.map((t,i)=>`<span class="tag">${t}<button type="button" data-x="${i}">×</button></span>`).join('')};
  const setForm=u=>{F('f_n').value=u?u.n:'';F('f_nik').value=u?u.nik:'';F('f_tgl').value=u?(u.lahir||''):'';F('f_g').value=u?u.g:'L';F('f_em').value=u?u.em:'';F('f_wa').value=u?u.wa:'';tags=u?[...u.dx]:[];edit=u?u.id:null;F('fBadge').textContent=u?'EDIT':'BARU';drawTags()};
  const demo=()=>{setForm(null);F('f_n').value='Rian Pratama';F('f_nik').value='3271041908920004';F('f_tgl').value='1992-08-19';F('f_em').value='rian.pratama@email.com';F('f_wa').value='+62 821-4567-8901';tags=['Hipertensi Primer','Diabetes Melitus Tipe 2'];drawTags()};
  const draw=()=>{
    /* [R] READ ★ ambil dari array 'users' -> saring (cari/usia/status) -> urutkan -> tampilkan ke tabel */
    const q=F('fq').value.toLowerCase(),ka=F('fk').value,fs=F('fs').value,so=F('fo').value;
    let d=users.filter(x=>(x.n+x.nik+x.em+x.id).toLowerCase().includes(q)&&(!ka||(ka==='anak'?x.u<18:ka==='dewasa'?x.u>=18&&x.u<60:x.u>=60))&&(!fs||x.st===fs));
    if(so==='nama')d=[...d].sort((a,b)=>a.n.localeCompare(b.n));if(so==='usia')d=[...d].sort((a,b)=>b.u-a.u);
    $('#uTot').textContent=(12474+users.length).toLocaleString('id-ID')+' Pasien Total';
    $('#ubody').innerHTML=d.map((x,i)=>`<tr class="${x.st==='Perlu Verifikasi'?'bad':''}"><td class="mono" style="color:var(--mut)">${String(i+1).padStart(2,'0')}</td><td><div class="nm">${av(x.n)}<div><b>${x.n}</b><span class="tg">${x.g}, ${x.u} Thn</span><div class="mono s">${x.id}</div></div></div></td>
    <td>${x.em}<small>${x.wa}</small></td><td>${x.tgl}</td><td><span class="pl dot ${x.st==='Aktif'?'':x.st==='Nonaktif'?'m':'r'}">${x.st}</span></td>
    <td style="white-space:nowrap"><button class="ic" data-e="${x.id}" title="Edit">${ic('edit',16)}</button><button class="ic d" data-d="${x.id}" title="Hapus">${ic('trash',16)}</button></td></tr>`).join('')||'<tr><td colspan="6">Pengguna tidak ditemukan.</td></tr>';
    $('#uinfo').innerHTML=pager(`Menampilkan 1 - ${d.length} dari <b>${(12474+users.length).toLocaleString('id-ID')}</b> pengguna`,[1,2,3,'…',2080]);
  };
  ['fq','fk','fs','fo'].forEach(i=>F(i).addEventListener('input',draw));F('fq').value=new URLSearchParams(location.search).get('q')||'';
  $('#ubody').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    /* [U] UPDATE langkah 1 ★ klik pensil -> data baris masuk ke formulir (badge jadi EDIT) */
    if(b.dataset.e){const u=users.find(x=>x.id===b.dataset.e);setForm(u);F('frm').scrollIntoView({behavior:'smooth',block:'center'})}
    /* [D] DELETE ★ klik tempat sampah -> konfirmasi -> hapus dari array -> simpan -> gambar ulang */
    if(b.dataset.d&&confirm('Hapus pengguna ini?')){users=users.filter(x=>x.id!==b.dataset.d);save();draw();toast('Pengguna dihapus')}};
  F('ftags').onclick=e=>{if(e.target.dataset.x){tags.splice(+e.target.dataset.x,1);drawTags()}};
  F('f_dx').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const v=e.target.value.trim();if(v){tags.push(v);e.target.value='';drawTags()}}};
  /* ★ SUBMIT FORMULIR: dipakai untuk [C] CREATE dan [U] UPDATE (dibedakan variabel 'edit') */
  F('frm').onsubmit=e=>{e.preventDefault();/* VALIDASI: NIK wajib 16 digit angka */ const nik=F('f_nik').value.trim();if(!/^\d{16}$/.test(nik))return toast('NIK harus 16 digit angka');
    const b=new Date(F('f_tgl').value),now=new Date();let u=now.getFullYear()-b.getFullYear();if(now<new Date(now.getFullYear(),b.getMonth(),b.getDate()))u--;
    const data={n:F('f_n').value.trim(),nik,lahir:F('f_tgl').value,u:Math.max(0,u),g:F('f_g').value,em:F('f_em').value.trim(),wa:F('f_wa').value.trim(),dx:[...tags]};
    /* [U] UPDATE langkah 2: timpa data lama dengan isi formulir */
    if(edit){Object.assign(users.find(x=>x.id===edit),data);toast('Data pengguna diperbarui')}
    /* [C] CREATE: buat ID baru (MED-xxxx), tambah di urutan paling atas */
    else{const n=Math.max(...users.map(x=>+x.id.slice(4)))+1;users.unshift({id:'MED-'+String(n).padStart(4,'0'),tgl:todayStr(),st:'Aktif',...data});toast('Pengguna baru ditambahkan')}
    /* ★ simpan ke localStorage, kosongkan form, tabel digambar ulang */
    save();setForm(null);draw()};
  $('#bBatal').onclick=()=>setForm(null);$('#bNew').onclick=()=>{setForm(null);F('f_n').focus();F('frm').scrollIntoView({behavior:'smooth',block:'center'})};
  $('#bExp').onclick=()=>exportTable('data-pengguna.csv');$('#bTinjau').onclick=()=>{F('fs').value='Perlu Verifikasi';draw()};
  $('#bSync').onclick=()=>{users.forEach(x=>{if(x.st==='Perlu Verifikasi')x.st='Aktif'});save();draw();toast('28 data NIK berhasil disinkronkan')};
  demo();draw();
}

/* ================= HALAMAN 3: JADWAL MINUM OBAT =================
   ★ CRUD LENGKAP: [C] formulir bawah, [R] tabel/timeline, [U] edit/jeda/play, [D] hapus (status Ditunda) */
const sess=[['Sesi Pagi','06:00 - 09:00 WIB','sun','1.420','36.8%','94.2%','68'],['Sesi Siang','12:00 - 14:00 WIB','sun','980','25.3%','89.6%','42'],['Sesi Sore','17:00 - 19:00 WIB','sun','640','16.5%','91.8%','31'],['Sesi Malam','20:00 - 22:00 WIB','moon','1.150','29.8%','95.1%','54']];
pages.jadwal=()=>`
${hd(ic('calendar',14)+' Manajemen Regimen Terapi Pasien','Jadwal Minum Obat','Kelola resep aktif, pengaturan interval alarm minum obat, dan kepatuhan pengobatan pasien secara real-time.',bt(ic('calendar',16)+' Kalender Jadwal','','data-toast="Kalender jadwal dibuka"')+bt(ic('download',16)+' Ekspor Rekap','l','id="bExp"')+bt(ic('clock',16)+' + Tambah Jadwal Baru','p','id="bNew"'))}
<section class="grid g4">${sess.map((s,i)=>`<div class="kp sess" style="border-top-color:${['#4aa3ff','#0a5cb3','#5b6b80','#0b2f5b'][i]}"><div class="row" style="align-items:flex-start"><small style="margin:0;line-height:1.5">${s[0]}<br><span style="font-weight:500;letter-spacing:0">${s[1]}</span></small><span class="ib">${ic(s[2],20)}</span></div><div class="kv" style="margin-top:12px">${s[3]}<span class="bd">${s[4]}</span></div><div class="kf"><span style="color:var(--blue);font-weight:600">● Kepatuhan ${s[5]}</span><span>${s[6]} batch siap</span></div></div>`).join('')}</section>
<section class="card"><div class="fl"><div class="in">${ic('search',16)}<input id="fq" placeholder="Cari nama pasien, nama obat, atau dosis..."></div><span class="chip" style="background:#fff;border:1px solid #d5dfec">${ic('calendar',16)} 24 Okt 2024</span>${sel('fs',[['','Semua Status'],'Aktif','Ditunda','Selesai Siklus'])}${sel('fe',[['','Semua Sesi'],'Pagi','Siang','Sore','Malam'])}<span class="pl dot" style="padding:10px 16px;font-size:12px" id="jCount"></span><div class="seg" id="jview"><button class="on">Tabel</button><button>Timeline</button></div></div></section>
<section class="card tbc"><div class="th"><h2>Daftar Jadwal Minum Obat Pasien <span class="pl" id="jTot" style="font-size:11px"></span></h2><span class="mut" style="font-size:12px">Diperbarui 3 menit lalu secara otomatis <button class="ic" data-toast="Data diperbarui">${ic('refresh',15)}</button></span></div>
<div id="jbody"></div></section>
<section class="card"><div class="row" style="align-items:flex-start;flex-wrap:wrap;margin-bottom:18px"><div style="display:flex;gap:14px;align-items:center"><span class="ib">${ic('save',20)}</span><div><h2 id="jTitle">Formulir Pengaturan Jadwal Obat Pasien</h2><p class="mut" style="font-size:13px;margin-top:3px">Buat jadwal pengingat baru dan sinkronisasikan langsung ke aplikasi ponsel pasien.</p></div></div><span class="pl" style="border-radius:6px;font-size:10.5px;letter-spacing:.05em">MODE KLINIS TERVERIFIKASI</span></div>
<form id="frm"><div class="f3"><div class="fld"><label class="row">Pilih Pasien Terdaftar <a style="color:var(--blue);font-weight:600;font-size:11px" data-go="pengguna">+ Pasien Baru</a></label><select id="f_p"></select><small>Pemberitahuan akan disinkronkan ke nomor WhatsApp pasien.</small></div>
<div class="fld"><label>Nama Obat & Kekuatan Sediaan</label><input id="f_o" value="Captopril 25 mg" required><small>Bentuk sediaan: Tablet Kompresi Oral</small></div>
<div class="fld"><label>Frekuensi Harian</label><select id="f_f"><option>1x Sehari</option><option selected>2x Sehari (Interval 12 jam)</option><option>3x Sehari (Tiap 8 Jam)</option><option>Bila Perlu (PRN)</option></select><small>Notifikasi pengingat otomatis berulang setiap hari.</small></div>
<div class="fld"><label>Jam Alarm Minum Obat</label><div class="f2"><input id="f_j1" type="time" value="06:30" required><input id="f_j2" type="time" value="18:30"></div><small>Disesuaikan dengan waktu istirahat pasien.</small></div>
<div class="fld"><label>Petunjuk Khusus Konsumsi</label><select id="f_k"><option selected>30 Menit Sesudah Makan</option><option>Sebelum Makan</option><option>Saat Makan</option><option>Sebelum Tidur Malam</option></select><small>Instruksi akan tertera pada kartu label digital.</small></div>
<div class="fld"><label>Durasi Program Terapi</label><div class="f2"><input id="f_d1" type="date" value="2024-10-24"><input id="f_d2" type="date" value="2024-11-23"></div><small>Siklus 30 hari kalender farmasi.</small></div></div>
<div class="row" style="flex-wrap:wrap;margin-top:6px"><label style="display:flex;gap:10px;align-items:center;font-size:13px;font-weight:600"><input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--blue)"> Kirim ringkasan jadwal dan aktivasi alarm ke aplikasi MediNote Pasien</label><div class="acts"><button type="button" class="bt" id="bReset" style="background:#eef4fc;box-shadow:none">Reset Formulir</button><button class="bt p" id="bSave">${ic('checkc',16)} Simpan & Jadwalkan Terapi</button></div></div></form></section>`;
function iniJadwal(){
  let J=store.get('mn_jadwal',seedJadwal),edit=null,view='Tabel';const save=()=>store.set('mn_jadwal',J),F=id=>$('#'+id);
  const users=store.get('mn_users',seedUsers);F('f_p').innerHTML=users.map(u=>`<option value="${u.id}">${u.n} (${u.id}) - Rekam Medis</option>`).join('');
  const act=j=>j.st==='Aktif'?`<button class="ic" data-a="eye" data-i="${j.id}">${ic('eye',17)}</button><button class="ic" data-a="edit" data-i="${j.id}">${ic('edit',17)}</button><button class="ic" data-a="pause" data-i="${j.id}">${ic('pause',17)}</button>`
    :j.st==='Ditunda'?`<button class="ic" data-a="eye" data-i="${j.id}">${ic('eye',17)}</button><button class="ic" style="color:var(--blue)" data-a="play" data-i="${j.id}">${ic('play',16)}</button><button class="ic d" data-a="del" data-i="${j.id}">${ic('trash',16)}</button>`
    :`<button class="ic" data-a="hist" data-i="${j.id}">${ic('history',17)}</button><button class="ic" data-a="again" data-i="${j.id}">${ic('repeat',17)}</button>`;
  const stp=s=>`<span class="pl dot ${s==='Ditunda'?'m':''}" style="${s==='Selesai Siklus'?'background:#dbeafe':''}">${s}</span>`;
  const draw=()=>{
    /* [R] READ ★ saring jadwal (cari/status/sesi) lalu tampil sebagai Tabel atau Timeline */
    const q=F('fq').value.toLowerCase(),s=F('fs').value,e=F('fe').value;
    const d=J.filter(j=>(j.n+j.obat+j.dosis).toLowerCase().includes(q)&&(!s||j.st===s)&&(!e||sesiOf(j.jam)===e));
    F('jTot').textContent='Total '+d.length+' Ditampilkan';F('jCount').textContent=(38644+J.length).toLocaleString('id-ID')+' Jadwal Aktif';
    if(view==='Timeline'){const g={};[...d].sort((a,b)=>a.jam.localeCompare(b.jam)).forEach(j=>(g[sesiOf(j.jam)]=g[sesiOf(j.jam)]||[]).push(j));
      F('jbody').innerHTML=`<div class="tl">${Object.entries(g).map(([k,a])=>`<h3>Sesi ${k}</h3>${a.map(j=>`<div><b style="width:60px">${j.jam}</b><span style="flex:1"><b>${j.n}</b> — ${j.obat} ${j.dosis}<small class="mut" style="display:block">${j.frek} • ${j.pet}</small></span>${stp(j.st)}</div>`).join('')}`).join('')||'<p class="mut">Tidak ada jadwal.</p>'}</div>`;return}
    F('jbody').innerHTML=`<div class="tw"><table><thead><tr><th>Nama Pasien</th><th>Nama Obat & Bentuk</th><th>Dosis</th><th>Waktu Minum</th><th>Frekuensi & Petunjuk</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${d.map(j=>`<tr><td><div class="nm">${av(j.n,36)}<div><b>${j.n}</b><small>${j.meta}</small></div></div></td>
    <td><b>${j.obat}</b><small style="color:var(--blue)">${ic('pill',11)} ${j.bentuk}</small></td><td><span class="tg" style="margin:0;background:#eef4fc;padding:6px 10px">${j.dosis}</span></td>
    <td><span style="display:flex;gap:8px;align-items:center"><span style="color:var(--blue)">${ic(['Malam'].includes(sesiOf(j.jam))?'moon':'sun',16)}</span><b>${j.jam} WIB</b><span class="mut">(${sesiOf(j.jam)})</span></span></td>
    <td><b>${j.frek}</b><small ${j.abx?'style="color:var(--red);font-weight:600"':''}>${j.pet}</small></td><td>${stp(j.st)}</td><td style="white-space:nowrap">${act(j)}</td></tr>`).join('')||'<tr><td colspan="7">Jadwal tidak ditemukan.</td></tr>'}</tbody></table></div>${pager(`Menampilkan <b>1-${d.length}</b> dari <b>${(38644+J.length).toLocaleString('id-ID')}</b> jadwal aktif pasien`,[1,2,3,'…',644])}`};
  const reset=()=>{edit=null;F('jTitle').textContent='Formulir Pengaturan Jadwal Obat Pasien';F('bSave').innerHTML=ic('checkc',16)+' Simpan & Jadwalkan Terapi';F('f_o').value='Captopril 25 mg';F('f_j1').value='06:30';F('f_j2').value='18:30'};
  ['fq','fs','fe'].forEach(i=>F(i).addEventListener('input',draw));
  $('#jview').onclick=e=>{if(e.target.tagName!=='BUTTON')return;$$('button',e.currentTarget).forEach(b=>b.classList.remove('on'));e.target.classList.add('on');view=e.target.textContent;draw()};
  F('jbody').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=J.find(x=>x.id==b.dataset.i);if(!j)return;
    /* ★ satu 'switch' menangani semua tombol aksi di baris tabel */
    switch(b.dataset.a){case'eye':toast(`${j.n}: ${j.obat} ${j.dosis}, ${j.jam} WIB, ${j.frek}`);break;
      /* [U] UPDATE langkah 1: muat jadwal ke formulir */
      case'edit':edit=j.id;F('f_p').value=j.uid;F('f_o').value=j.obat+' '+j.dosis.split(' (')[0];F('f_j1').value=j.jam;F('jTitle').textContent='Edit Jadwal Obat Pasien';F('bSave').innerHTML=ic('checkc',16)+' Perbarui Jadwal';F('frm').scrollIntoView({behavior:'smooth',block:'center'});break;
      /* [U] UPDATE status: Aktif -> Ditunda -> Aktif */
      case'pause':j.st='Ditunda';toast('Jadwal ditunda');break;case'play':j.st='Aktif';toast('Jadwal diaktifkan kembali');break;
      /* [D] DELETE (hanya baris berstatus Ditunda) */
      case'del':if(confirm('Hapus jadwal ini?')){J=J.filter(x=>x.id!==j.id);toast('Jadwal dihapus')}break;
      case'again':j.st='Aktif';toast('Siklus baru dimulai');break;case'hist':location.href='riwayat.html';return}
    save();draw()};
  /* ★ SUBMIT FORMULIR JADWAL: [C] CREATE atau [U] UPDATE */
  F('frm').onsubmit=e=>{e.preventDefault();const u=users.find(x=>x.id===F('f_p').value)||users[0],txt=F('f_o').value.trim(),m=txt.match(/\d+\s?(mg|mcg|g|ml)/i);
    const data={uid:u.id,n:u.n,meta:`ID: ${u.id} • ${u.g==='L'?'Pria':'Wanita'}, ${u.u} th`,obat:m?txt.replace(m[0],'').trim():txt,bentuk:'Tablet Oral',dosis:(m?m[0].replace(/\s/,' '):'-')+' (1 Tablet)',jam:F('f_j1').value,frek:F('f_f').value.replace(/ \(Interval.*\)/,''),pet:F('f_k').value};
    /* [U] UPDATE langkah 2 */
    if(edit){Object.assign(J.find(x=>x.id===edit),data);toast('Jadwal diperbarui')}/* [C] CREATE */else{J.unshift({id:Date.now(),st:'Aktif',...data});toast('Jadwal disimpan & disinkronkan ke aplikasi pasien')}
    save();reset();draw()};
  $('#bReset').onclick=reset;$('#bNew').onclick=()=>{reset();F('frm').scrollIntoView({behavior:'smooth',block:'center'})};$('#bExp').onclick=()=>exportTable('jadwal-minum-obat.csv');draw();
}

/* ================= HALAMAN 4: RIWAYAT KONSUMSI =================
   ★ Hanya [R] READ: grafik area (SVG), filter, tabel log kepatuhan. */
const chartSets={'Hari Ini':[[10,78,55,92,70],[2,12,26,12,5]],'7 Hari':[[20,70,60,85,75],[4,14,22,10,8]],'30 Hari':[[25,72,62,80,78],[5,10,18,9,7]]};
pages.riwayat=()=>`
${hd('MediNote Portal > Monitoring Klinis > <b>Riwayat Konsumsi Obat</b>','Riwayat Konsumsi Obat','Log pemantauan kepatuhan minum obat harian pasien, verifikasi waktu minum, dan catatan keterlambatan di seluruh bangsal klinis dan rawat jalan.',`<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-end">${bt(ic('download',16)+' Unduh Rekap Medis (PDF/Excel)','','id="bExp"')}${bt(ic('bell',16)+' Kirim Notifikasi Pengingat Massal','p','data-toast="Pengingat massal dikirim ke 2.840 pasien"')}</div>`)}
<section class="hero"><div style="display:flex;gap:20px;align-items:center;position:relative;z-index:1"><span class="ib">${ic('trend',22)}</span><div><span class="pl n" style="background:#fff;color:var(--navy);font-size:10px">INSIGHT REAL-TIME</span> <small style="opacity:.7;margin-left:8px">Pembaruan 5 menit lalu</small><p>Rata-rata Kepatuhan Pasien Hari Ini: 89.2% — Puncak keterlambatan terdeteksi pada rentang pagi 07:00–09:00 WIB. Sebanyak 12 perawat bangsal siaga telah menerima tiket pengingat lanjutan.</p></div></div>${bt('Lihat Laporan Detail '+ic('arrow',15),'','data-go="dash"')}</section>
<section class="grid g4">
${kpL('Total Konsumsi','34.120','Kali','pill','','<span>Akumulasi log terjadwal</span>','<span class="pl m">Bulan Ini</span>')}
${kpL('Sudah Diminum','30.128','Kali','checkc','','<span style="color:var(--blue)">Tepat waktu & terverifikasi</span>','<span class="pl m">88.3% Kepatuhan</span>')}
${kpL('Belum Diminum','2.840','Jadwal','hourg','','<span>Menunggu konfirmasi hari ini</span>','<span class="pl m">7.1% Pending</span>')}
${kpL('Terlewat','1.152','Kali','calendar','red','<span style="color:var(--red);font-weight:600">${ic("alert",13)} Jadwal terlewat >2 jam</span>'.replace('${ic("alert",13)}',ic('alert',13)),'<span class="pl r">4.6% Missed</span>')}</section>
<section class="split2" style="grid-template-columns:minmax(0,1fr) 330px"><div class="card"><div class="row" style="align-items:flex-start;flex-wrap:wrap"><div><h2>Distribusi Kepatuhan per Jam</h2><p class="mut" style="margin:3px 0 0;font-size:12px">Frekuensi konsumsi aktual vs keterlambatan (24 Oktober 2024)</p></div><div class="seg" id="rseg">${Object.keys(chartSets).map((t,i)=>`<button class="${i?'':'on'}">${t}</button>`).join('')}</div></div><div id="rchart" style="margin-top:14px"></div>
<div class="row" style="justify-content:flex-start;gap:24px;font-size:12px;font-weight:600;margin-top:8px"><span style="color:var(--blue)">● <span style="color:var(--txt)">Sudah Diminum (Tepat Waktu)</span></span><span style="color:var(--red)">● <span style="color:var(--txt)">Terlambat >2 Jam</span></span></div></div>
<div class="card"><div class="row"><h2>Metode Verifikasi</h2><span style="color:var(--blue)">${ic('shield',18)}</span></div><div class="row" style="gap:18px;margin:22px 0;align-items:center"><div class="donut" style="width:96px;height:96px;margin:0;background:conic-gradient(#0a5cb3 0 68%,#e1eaf5 68%)"><div style="width:76px;height:76px;font-size:17px"><span>68%<span class="dlab" style="font-size:7px;margin:0">BLISTER FOTO</span></span></div></div>
<div style="flex:1;font-size:12px">${[['Foto Blister AI','68.4%',68],['Konfirmasi Mandiri','21.8%',22],['Manual Perawat','9.8%',10]].map(([l,v,p])=>`<div style="margin-bottom:10px"><div class="row"><span>${l}</span><b style="color:var(--blue)">${v}</b></div><div class="bar" style="margin-top:4px"><i style="width:${p}%"></i></div></div>`).join('')}</div></div>
<div class="row note" style="margin:0;font-size:12px">Akurasi validasi foto OCR: <b>99.1%</b><a data-toast="Membuka pengaturan AI" style="margin:0">Kelola AI</a></div></div></section>
<section class="card"><div class="fl"><div class="in">${ic('search',16)}<input id="fq" placeholder="Cari nama pasien, nama obat, atau ID..."></div><span class="chip" style="background:#fff;border:1px solid #d5dfec">${ic('calendar',16)} 01 Okt - 24 Okt 2024</span>${sel('fs',[['','Semua Status'],'Sudah Diminum','Belum Diminum','Terlewat'])}${sel('ft',[['','Semua Terapi'],...[...new Set(riwayat.map(r=>r.dx))]])}${bt('Terapkan Filter','p','id="bApply" style="background:var(--navy)"')}<button class="bt" id="bRes" style="box-shadow:none;background:none">${ic('refresh',14)} Reset</button></div></section>
<section class="card tbc"><div class="th"><h2>Log & Riwayat Kepatuhan Konsumsi Obat <span class="pl" id="rTot" style="font-size:11px"></span></h2><span class="mut"><button class="ic" data-toast="Data diperbarui">${ic('refresh',16)}</button></span></div>
<div class="tw"><table><thead><tr><th>Nama Pasien</th><th>Nama Obat & Dosis</th><th>Jadwal Minum</th><th>Waktu Konsumsi / Log</th><th>Status Kepatuhan</th><th>Catatan / Verifikasi</th><th>Aksi</th></tr></thead><tbody id="rbody"></tbody></table></div>${pager('Menampilkan 1–6 dari <b>34.120</b> data konsumsi obat • Baris per halaman: 20',[1,2,3,'…',1706])}</section>
<section class="grid g3">${[['pill','SOP Validasi Mandiri','Protokol konfirmasi foto blister & rekap','ext','Membuka dokumen SOP'],['activity','Sinkronisasi Farmasi','Integrasi SIMRS & Depo Obat Rawat Jalan','','Sinkronisasi farmasi aktif'],['checkc','Audit Trail Kemenkes','Tervalidasi sesuai standar SatuSehat','shield','Audit trail tervalidasi']].map(c=>`<div class="mini lnk" data-toast="${c[4]}" style="cursor:pointer"><span class="ib">${ic(c[0],20)}</span><div style="flex:1"><b>${c[1]}</b><small>${c[2]}</small></div><span style="color:var(--blue)">${c[3]?ic(c[3],16):'●'}</span></div>`).join('')}</section>`;
function iniRiwayat(){
  const F=id=>$('#'+id);
  const area=(v,col,id)=>{const x=i=>i*150+10,y=n=>175-n*1.6;let d=`M${x(0)},${y(v[0])}`;v.forEach((n,i)=>{if(i){const m=(x(i-1)+x(i))/2;d+=` C${m},${y(v[i-1])} ${m},${y(n)} ${x(i)},${y(n)}`}});
    return `<path d="${d} L${x(4)},175 L${x(0)},175 Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.5"/>${col==='#0a5cb3'?v.map((n,i)=>i&&i<4?`<circle cx="${x(i)}" cy="${y(n)}" r="4.5" fill="#fff" stroke="${col}" stroke-width="2.5"/>`:'').join(''):''}`};
  const chart=k=>{const [b,r]=chartSets[k];F('rchart').innerHTML=`<svg viewBox="0 0 620 215" width="100%"><defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a5cb3" stop-opacity=".25"/><stop offset="1" stop-color="#0a5cb3" stop-opacity="0"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0262d" stop-opacity=".2"/><stop offset="1" stop-color="#c0262d" stop-opacity="0"/></linearGradient></defs>
    ${[0,1,2].map(i=>`<line x1="0" x2="620" y1="${20+i*77}" y2="${20+i*77}" stroke="#e6edf6" stroke-dasharray="4 4"/>`).join('')}${area(b,'#0a5cb3','gb')}${area(r,'#c0262d','gr')}
    ${['06:00 WIB','08:00 WIB (Pagi)','12:00 WIB (Siang)','18:00 WIB (Sore)','22:00 WIB'].map((l,i)=>`<text x="${i*150+10}" y="204" font-size="11" fill="#5b6b80" text-anchor="${i?i==4?'end':'middle':'start'}">${l}</text>`).join('')}</svg>`};
  chart('Hari Ini');F('rseg').onclick=e=>{if(e.target.tagName!=='BUTTON')return;$$('button',e.currentTarget).forEach(b=>b.classList.remove('on'));e.target.classList.add('on');chart(e.target.textContent)};
  const act=a=>({ok:`<button class="ic" data-t="Detail log dibuka">${ic('eye',18)}</button><button class="ic" data-t="Log tervalidasi">${ic('checkc',18)}</button>`,ingat:`${bt('Ingatkan','l sm','data-t="Pengingat dikirim ke pasien"')}<button class="ic" data-t="Detail log dibuka">${ic('eye',18)}</button>`,
    esk:`${bt('Eskalasi','rd sm','data-t="Kasus dieskalasi ke dokter jaga"')}<button class="ic" data-t="Opsi lainnya">${ic('more',18)}</button>`,more:`<button class="ic" data-t="Detail log dibuka">${ic('eye',18)}</button><button class="ic" data-t="Opsi lainnya">${ic('more',18)}</button>`,wali:`${bt('Hubungi Wali','rd sm','data-t="Menghubungi wali pasien…"')}<button class="ic" data-t="Opsi lainnya">${ic('more',18)}</button>`}[a]);
  const draw=()=>{const q=F('fq').value.toLowerCase(),s=F('fs').value,t=F('ft').value;
    const d=riwayat.filter(r=>(r.n+r.obat+r.id).toLowerCase().includes(q)&&(!s||r.st===s)&&(!t||r.dx===t));F('rTot').textContent=d.length+' Catatan Ditampilkan';
    F('rbody').innerHTML=d.map(r=>{const bad=r.st==='Terlewat';return `<tr><td><div class="nm">${av(r.n,38)}<div><b>${r.n}</b><div style="margin-top:3px"><span class="mono" style="color:var(--mut)">${r.id}</span> <span class="tg" style="margin-left:4px">${r.dx}</span></div></div></div></td><td><b>${r.obat}</b><small>${r.ds}</small></td><td>${ic('clock',13)} ${r.jd}</td>
    <td>${r.log?`<b ${bad?'style="color:var(--red)"':''}>${r.log}</b><small ${bad?'style="color:var(--red)"':'style="color:var(--blue)"'}>${r.lg||''}</small>`:'<i class="mut">Belum Konfirmasi</i>'}</td><td>${stPill(r.st)}</td><td ${bad?'style="color:var(--red)"':''}>${r.cat}</td><td style="white-space:nowrap">${act(r.a)}</td></tr>`}).join('')||'<tr><td colspan="7">Data tidak ditemukan.</td></tr>'};
  $('#bApply').onclick=()=>{draw();toast('Filter diterapkan')};$('#bRes').onclick=()=>{F('fq').value='';F('fs').value='';F('ft').value='';draw()};F('fq').addEventListener('input',draw);
  F('rbody').onclick=e=>{const b=e.target.closest('[data-t]');if(b)toast(b.dataset.t)};$('#bExp').onclick=()=>exportTable('riwayat-konsumsi-obat.csv');draw();
}

/* ================= SHELL & ROUTER ================= */
/* ★ ROUTER: sidebar & topbar dibuat sekali oleh JavaScript, jadi 4 file HTML cukup berisi kerangka kosong */
const NAV=[['dash','Dashboard','grid','index.html'],['pengguna','Data Pengguna','users','pengguna.html'],['jadwal','Jadwal Minum Obat','calendar','jadwal.html'],['riwayat','Riwayat Konsumsi Obat','history','riwayat.html']];
/* halaman ditentukan dari NAMA FILE (index.html -> dash, pengguna.html -> pengguna, dst.) */
const key=(decodeURIComponent(location.pathname).split('/').pop()||'index.html').replace(/\.html?$/i,'').replace(/^index$/,'dash');
const page=pages[key]?key:'dash';
const urlOf=id=>(NAV.find(n=>n[0]===id)||NAV[0])[3];
$('#app').innerHTML=`<aside class="side"><a href="index.html"><img src="logo.png" alt="MediNote"></a><h6>MENU UTAMA</h6><nav>${NAV.map(([k,t,i,u])=>`<a class="nv ${k===page?'on':''}" href="${u}">${ic(i,17)} ${t}</a>`).join('')}</nav>
<div class="sys"><h6>SISTEM</h6><a class="nv" data-toast="Pengaturan & Bantuan dibuka" style="cursor:pointer">${ic('gear',17)} Pengaturan & Bantuan</a><a class="nv" data-toast="Anda telah keluar sesi (demo)" style="cursor:pointer;color:var(--txt)">${ic('logout',17)} Keluar Sesi</a></div></aside>
<div class="ct"><header class="top"><label class="sr">${ic('search',16)}<input id="gs" placeholder="Cari pasien, obat, atau jadwal..."></label><span class="chip">${ic('calendar',16)} ${page==='dash'?'Hari Ini':'Hari Ini, 24 Oktober 2024'}</span><span class="sp"></span><button class="bell" data-toast="3 notifikasi baru">${ic('bell',20)}<i></i></button>
<div class="prof"><span class="av c0" style="width:38px;height:38px">SJ</span><div><b>dr. Sarah Jenkins</b><small>Administrator Medis</small></div>${ic('chev',16)}</div></header><main id="view"></main></div>`;
$('#view').innerHTML=pages[page]();({dash:iniDash,pengguna:iniPengguna,jadwal:iniJadwal,riwayat:iniRiwayat})[page]();
document.title='MediNote Admin – '+NAV.find(n=>n[0]===page)[1];
$('#gs').addEventListener('keydown',e=>{if(e.key==='Enter')location.href='pengguna.html?q='+encodeURIComponent(e.target.value)});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();location.href=urlOf(g.dataset.go);return}
  const c=e.target.closest('[data-csv]');if(c){exportTable(c.dataset.csv);return}const t=e.target.closest('[data-toast]');if(t)toast(t.dataset.toast)});
