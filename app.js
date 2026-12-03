// Potential Donor Dashboard & Case Registry
// Fiscal Year ต.ค. 68 - ก.ย. 69 (Oct 2025 - Sep 2026)

const DEFAULT_DEPARTMENTS = [
  "ER", "CCU", "MICU1", "MICU2", "MICU3", "MICU4", "GICU", "ICU CVT", 
  "SICU", "RCU", "NsICU", "PICU", "STROKE", "อญ1", "อญ2", "อช1", 
  "อช2", "ชีวาภิบาล ", "ENT", "Ortho ชาย ", "Sx.หญิง", "Sx.ชาย", 
  "Nuro sx.", "Ortho หญิง", "เดิน Round", "ญาติแจ้ง"
];

const DEFAULT_PERIODS = [
  {
    id: "fy69",
    label: "ปีงบประมาณ 2569 (ต.ค. 68 - ก.ย. 69)",
    shortLabel: "ตค68-กย69",
    startDate: "2025-10-01",
    endDate: "2026-09-30"
  },
  {
    id: "fy70",
    label: "ปีงบประมาณ 2570 (ต.ค. 69 - ก.ย. 70)",
    shortLabel: "ตค69-กย70",
    startDate: "2026-10-01",
    endDate: "2027-09-30"
  }
];

let departments = [];
let periods = [];

// Clean trimmed name mapping for matching
function cleanDept(dept) {
  return (dept || "").trim();
}

const STORAGE_KEY = "potential_donor_cases_v1";
const DEPTS_STORAGE_KEY = "potential_donor_depts_v1";
const PERIODS_STORAGE_KEY = "potential_donor_periods_v1";
const THEME_MODE_KEY = "potential_donor_theme_mode_v1";
const THEME_PALETTE_KEY = "potential_donor_theme_palette_v1";
const ADMIN_PWD_STORAGE_KEY = "potential_donor_admin_pwd_v1";
const ADMIN_AUTH_SESSION_KEY = "potential_donor_admin_session_v1";
const ADMIN_AUTH_LOCAL_KEY = "potential_donor_admin_local_v1";
const DEFAULT_ADMIN_PWD = "admin1234";

// Theme Palettes definition (Vibrant & Cute)
const THEME_PALETTES = {
  mint: { name: "Emerald Mint", label: "🌿 มินต์สดชื่น", color: "#0d9488" },
  sakura: { name: "Sakura Sweet", label: "🌸 ซากุระหวาน", color: "#f43f5e" },
  lavender: { name: "Lavender Dream", label: "💜 ลาเวนเดอร์", color: "#8b5cf6" },
  ocean: { name: "Ocean Blue", label: "🌊 โอเชียนบลู", color: "#0284c7" },
  peach: { name: "Peach Sunset", label: "🍑 พีชซันเซ็ต", color: "#f97316" },
  lemon: { name: "Lemon Sunshine", label: "🍋 เลมอนสดใส", color: "#d97706" },
  bubblegum: { name: "Bubble Gum", label: "🍬 บับเบิ้ลกัม", color: "linear-gradient(135deg, #ec4899, #06b6d4)" }
};

let currentMode = "auto"; // 'light', 'dark', 'auto'
let currentPalette = "mint"; // 'mint', 'sakura', 'lavender', 'ocean', 'peach', 'lemon', 'bubblegum'

// In-memory cases array
let cases = [];
let editingCaseId = null;

// Initial Mock Cases for realistic clinical demonstration

const SAMPLE_CASES = [
  {
    id: "CASE-202510-001",
    date: "2025-10-05",
    time: "08:30",
    hn: "6801234",
    name: "นายสมชาย (นามสมมุติ)",
    age: 42,
    gender: "ชาย",
    dept: "NsICU",
    diagnosis: "Severe TBI with ICH c herniation",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ & Eye",
    organsDetail: ["ไตซ้าย", "ไตขวา", "ตับ", "ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "เคสสมองตาย ญาติเข้าใจและร่วมมือดีมาก"
  },
  {
    id: "CASE-202510-002",
    date: "2025-10-12",
    time: "14:15",
    hn: "6801452",
    name: "นางสมศรี (นามสมมุติ)",
    age: 58,
    gender: "หญิง",
    dept: "ER",
    diagnosis: "Out of hospital cardiac arrest (OHCA)",
    notifyType: "cardiac Dead",
    isPotentialOrgan: false,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Eye",
    organsDetail: ["ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "จัดเก็บดวงตาภายใน 4 ชม. หลังเสียชีวิต"
  },
  {
    id: "CASE-202510-003",
    date: "2025-10-20",
    time: "21:00",
    hn: "6801890",
    name: "นายอนุชา",
    age: 35,
    gender: "ชาย",
    dept: "SICU",
    diagnosis: "Blunt abdominal trauma, massive bleeding, severe hypoxic encephalopathy",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ",
    organsDetail: ["ไตซ้าย", "ไตขวา", "หัวใจ"],
    notes: "ดวงตาติดเชื้อเดิม จัดเก็บเฉพาะอวัยวะ"
  },
  {
    id: "CASE-202511-004",
    date: "2025-11-02",
    time: "09:40",
    hn: "6802115",
    name: "นายบุญส่ง",
    age: 63,
    gender: "ชาย",
    dept: "MICU1",
    diagnosis: "Septic shock with MODS, Brain death like",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "ไม่เข้าเกณฑ์บริจาค",
    ineligibleReason: "ติดเชื้อในกระแสเลือดรุนแรง (Severe Sepsis/Bacteremia)",
    action: "ไม่ได้เจรจา",
    notActionReason: "ไม่เข้าเกณฑ์ทางการแพทย์",
    negotiation: "ไม่ยินยอม",
    refusalReason: "-",
    summary: "ไม่ได้จัดเก็บ",
    notRetrieveReason: "ไม่เข้าเกณฑ์",
    donationType: "-",
    organsDetail: [],
    notes: "มีผล hemoculture ขึ้นเชื้อดื้อยา"
  },
  {
    id: "CASE-202511-005",
    date: "2025-11-15",
    time: "11:20",
    hn: "6802580",
    name: "นางพรทิพย์",
    age: 49,
    gender: "หญิง",
    dept: "STROKE",
    diagnosis: "Massive cerebellar hemorrhage with brainstem compression",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ไม่ยินยอม",
    refusalReason: "ญาติบางท่านยังทำใจไม่ได้ และมีความเชื่อเรื่องร่างหลังเสียชีวิต",
    summary: "ไม่ได้จัดเก็บ",
    notRetrieveReason: "ญาติไม่ยินยอม",
    donationType: "-",
    organsDetail: [],
    notes: "เจรจา 2 ครั้ง ญาติเคารพความเห็นของบิดามารดา"
  },
  {
    id: "CASE-202511-006",
    date: "2025-11-28",
    time: "16:45",
    hn: "6803120",
    name: "นายเกรียงไกร",
    age: 28,
    gender: "ชาย",
    dept: "Nuro sx.",
    diagnosis: "Traumatic SDH post craniectomy",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ & Eye",
    organsDetail: ["ไตซ้าย", "ไตขวา", "หัวใจ", "ตับ", "ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "ทีมสภากาชาดไทยเข้าผ่าตัดจัดเก็บสำเร็จ"
  },
  {
    id: "CASE-202512-007",
    date: "2025-12-04",
    time: "03:10",
    hn: "6803450",
    name: "นายวินัย",
    age: 52,
    gender: "ชาย",
    dept: "CCU",
    diagnosis: "Anoxic brain damage s/p CPR from STEMI",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "ไม่ได้จัดเก็บ",
    notRetrieveReason: "ผู้ป่วยเกิด Cardiac arrest ซ้ำก่อนเข้าห้องผ่าตัด ไม่สามารถกู้ชีพได้",
    donationType: "-",
    organsDetail: [],
    notes: "สภาพ hemodynamic unstable ก่อนส่งต่อ"
  },
  {
    id: "CASE-202512-008",
    date: "2025-12-18",
    time: "13:00",
    hn: "6804100",
    name: "นางสาวมลทิรา",
    age: 45,
    gender: "หญิง",
    dept: "เดิน Round",
    diagnosis: "Spontaneous SAH ruptured A-com aneurysm",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ & Eye",
    organsDetail: ["ไตซ้าย", "ไตขวา", "ตับ", "ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "พบจากการเดิน round หอผู้ป่วยประสาทศัลยกรรม"
  },
  {
    id: "CASE-202601-009",
    date: "2026-01-10",
    time: "10:30",
    hn: "6804820",
    name: "นายประเสริฐ",
    age: 68,
    gender: "ชาย",
    dept: "ชีวาภิบาล ",
    diagnosis: "End stage renal disease with heart failure (Palliative care)",
    notifyType: "cardiac Dead",
    isPotentialOrgan: false,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Eye",
    organsDetail: ["ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "ผู้ป่วยและญาติมีความประสงค์บริจาคดวงตาตั้งแต่ก่อนเสียชีวิต"
  },
  {
    id: "CASE-202601-010",
    date: "2026-01-22",
    time: "07:15",
    hn: "6805190",
    name: "นายชาญชัย",
    age: 50,
    gender: "ชาย",
    dept: "ICU CVT",
    diagnosis: "Post aortic dissection repair with severe brain ischemia",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ",
    organsDetail: ["ไตซ้าย", "ไตขวา", "ตับ"],
    notes: "จัดเก็บอวัยวะได้ไต 2 ข้าง และตับ"
  },
  {
    id: "CASE-202602-011",
    date: "2026-02-05",
    time: "15:20",
    hn: "6805700",
    name: "นางวรรณา",
    age: 72,
    gender: "หญิง",
    dept: "อญ1",
    diagnosis: "Septic shock s/p pneumonia, Cardiac death",
    notifyType: "cardiac Dead",
    isPotentialOrgan: false,
    isPotentialEye: true,
    assessment: "ไม่เข้าเกณฑ์บริจาค",
    ineligibleReason: "เสียชีวิตเกินเวลาและมีภาวะติดเชื้อที่กระจกตา",
    action: "ไม่ได้เจรจา",
    notActionReason: "ไม่เข้าเกณฑ์",
    negotiation: "ไม่ยินยอม",
    refusalReason: "-",
    summary: "ไม่ได้จัดเก็บ",
    notRetrieveReason: "ไม่เข้าเกณฑ์",
    donationType: "-",
    organsDetail: [],
    notes: "ประเมินแล้วไม่เข้าเกณฑ์รับบริจาค"
  },
  {
    id: "CASE-202602-012",
    date: "2026-02-18",
    time: "18:00",
    hn: "6806200",
    name: "นายธนากร",
    age: 39,
    gender: "ชาย",
    dept: "ญาติแจ้ง",
    diagnosis: "ผู้ป่วยมีบัตรแสดงความจำนงบริจาคอวัยวะสภากาชาดไทย เสียชีวิตจากอุบัติเหตุ",
    notifyType: "GCS 2T",
    isPotentialOrgan: true,
    isPotentialEye: true,
    assessment: "เข้าเกณฑ์รับบริจาค",
    ineligibleReason: "",
    action: "เจรจา",
    notActionReason: "",
    negotiation: "ยินยอม",
    refusalReason: "",
    summary: "จัดเก็บ",
    notRetrieveReason: "",
    donationType: "Organ & Eye",
    organsDetail: ["ไตซ้าย", "ไตขวา", "หัวใจ", "ตับ", "ดวงตาซ้าย", "ดวงตาขวา"],
    notes: "ญาติโทรแจ้งศูนย์ประสานงานรับบริจาคอวัยวะโดยตรง"
  }
];

// Load cases from localStorage or init with sample
function initStorage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      cases = JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse saved cases:", e);
      cases = [...SAMPLE_CASES];
      saveToStorage();
    }
  } else {
    cases = [...SAMPLE_CASES];
    saveToStorage();
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
}

// ==========================================
// Firebase Firestore Real-Time Sync
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDIFLArxEpYA4g75k8CoZpKzOnpoxLS0ZM",
  authDomain: "potential-donor.firebaseapp.com",
  projectId: "potential-donor",
  storageBucket: "potential-donor.firebasestorage.app",
  messagingSenderId: "254982573216",
  appId: "1:254982573216:web:6ec3cb2ec18496130ecdc5",
  measurementId: "G-Q53GJVWDY7"
};

let db = null;
let isFirebaseReady = false;

function updateSyncStatus(state, text) {
  const dot = document.getElementById("sync-dot");
  const label = document.getElementById("sync-text");
  if (dot) {
    dot.style.background = state === "online" ? "#10b981" : state === "error" ? "#ef4444" : "#f59e0b";
  }
  if (label) label.innerText = text;
}

function initFirebase() {
  if (typeof firebase === "undefined") {
    updateSyncStatus("offline", "โหมดออฟไลน์ (LocalStorage)");
    return;
  }
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
    isFirebaseReady = true;
    updateSyncStatus("online", "กำลังซิงค์ข้อมูล Real-time...");

    // 1. Listen to settings/config (departments, periods, adminPassword)
    db.collection("settings").doc("config").onSnapshot(
      (doc) => {
        if (doc.exists) {
          const data = doc.data();
          if (Array.isArray(data.departments) && data.departments.length > 0) {
            departments = data.departments;
            localStorage.setItem(DEPTS_STORAGE_KEY, JSON.stringify(departments));
            renderDepartmentDropdowns();
            if (document.getElementById("manage-depts-modal")?.classList.contains("active")) {
              renderDeptsList();
            }
          }
          if (Array.isArray(data.periods) && data.periods.length > 0) {
            periods = data.periods;
            const addedDefault = ensureDefaultFiscalYears();
            localStorage.setItem(PERIODS_STORAGE_KEY, JSON.stringify(periods));
            if (addedDefault) {
              syncSettingsToCloud();
            }
            if (!periods.some(p => p.id === currentFilterPeriod) && currentFilterPeriod !== "all") {
              currentFilterPeriod = getDefaultActivePeriodId();
            }
            renderPeriodDropdown();
            if (document.getElementById("manage-periods-modal")?.classList.contains("active")) {
              renderPeriodsList();
            }
          }
          if (data.adminPassword) {
            localStorage.setItem(ADMIN_PWD_STORAGE_KEY, data.adminPassword);
          }
          renderAll();
          updateSyncStatus("online", "เชื่อมต่อ Firebase (Real-time)");
        } else {
          seedInitialCloudData();
        }
      },
      (err) => {
        console.error("Firestore settings listener error:", err);
        updateSyncStatus("error", "ซิงค์ตั้งค่าขัดข้อง (ตรวจ Rules)");
      }
    );

    // 2. Listen to cases collection
    db.collection("cases").onSnapshot(
      (snapshot) => {
        const cloudCases = [];
        snapshot.forEach(doc => {
          cloudCases.push(doc.data());
        });
        cases = cloudCases;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
        renderAll();
        updateSyncStatus("online", "เชื่อมต่อ Firebase (Real-time)");
      },
      (err) => {
        console.error("Firestore cases listener error:", err);
        updateSyncStatus("error", "เชื่อมต่อ Firebase ขัดข้อง");
      }
    );
  } catch (e) {
    console.error("Firebase init failed:", e);
    updateSyncStatus("offline", "โหมดออฟไลน์ (LocalStorage)");
  }
}

async function seedInitialCloudData() {
  if (!isFirebaseReady || !db) return;
  try {
    await db.collection("settings").doc("config").set({
      departments: departments,
      periods: periods,
      adminPassword: getAdminPassword(),
      initialized: true
    });

    const casesSnap = await db.collection("cases").limit(1).get();
    if (casesSnap.empty && cases.length > 0) {
      await replaceAllCasesInCloud(cases);
    }
  } catch (err) {
    console.error("Initial cloud seed error:", err);
  }
}

function syncCaseToCloud(caseData) {
  if (!isFirebaseReady || !db) return;
  db.collection("cases").doc(caseData.id).set(caseData).catch(err => {
    console.error("Failed to sync case:", err);
    showToast("ไม่สามารถซิงค์เคสขึ้น Firebase ได้", "error");
  });
}

function deleteCaseFromCloud(id) {
  if (!isFirebaseReady || !db) return;
  db.collection("cases").doc(id).delete().catch(err => {
    console.error("Failed to delete case on Firebase:", err);
    showToast("ไม่สามารถลบเคสบน Firebase ได้", "error");
  });
}

function syncSettingsToCloud() {
  if (!isFirebaseReady || !db) return;
  db.collection("settings").doc("config").set({
    departments: departments,
    periods: periods,
    adminPassword: getAdminPassword(),
    initialized: true
  }, { merge: true }).catch(err => {
    console.error("Failed to sync settings:", err);
  });
}

async function replaceAllCasesInCloud(newCases) {
  if (!isFirebaseReady || !db) return;
  try {
    const existingSnap = await db.collection("cases").get();
    const ops = [];
    existingSnap.forEach(doc => {
      ops.push({ type: "delete", ref: doc.ref });
    });
    newCases.forEach(c => {
      ops.push({ type: "set", ref: db.collection("cases").doc(c.id), data: c });
    });

    // Chunk into batches of 400 (Firestore limit is 500)
    for (let i = 0; i < ops.length; i += 400) {
      const batch = db.batch();
      const chunk = ops.slice(i, i + 400);
      chunk.forEach(op => {
        if (op.type === "delete") batch.delete(op.ref);
        else batch.set(op.ref, op.data);
      });
      await batch.commit();
    }
  } catch (err) {
    console.error("Failed to replace cloud cases:", err);
    showToast("เกิดข้อผิดพลาดในการซิงค์ข้อมูลขึ้น Firebase", "error");
  }
}

// Shared metric helpers for Department & Monthly summaries
const THAI_MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

function formatThaiMonth(ym) {
  if (!ym || ym.length < 7) return ym || "-";
  const yearAD = parseInt(ym.slice(0, 4), 10);
  const monthIdx = parseInt(ym.slice(5, 7), 10) - 1;
  const thaiYearShort = String((yearAD + 543) % 100).padStart(2, "0");
  return `${THAI_MONTHS_SHORT[monthIdx] || ym.slice(5, 7)} ${thaiYearShort}`;
}

function createEmptyMetricRow(extraProps = {}) {
  return {
    ...extraProps,
    count: 0,
    gcs2t: 0,
    cardiacDead: 0,
    potentialOrgan: 0,
    potentialEye: 0,
    eligible: 0,
    ineligible: 0,
    negotiated: 0,
    notNegotiated: 0,
    consented: 0,
    notConsented: 0,
    retrieved: 0,
    notRetrieved: 0,
    organOnly: 0,
    eyeOnly: 0,
    organAndEye: 0
  };
}

function accumulateCaseMetrics(row, c) {
  row.count += 1;
  if (c.notifyType === "GCS 2T") {
    row.gcs2t += 1;
  } else if (c.notifyType === "cardiac Dead" || c.notifyType === "cardiac death" || c.notifyType === "Cardiac Dead") {
    row.cardiacDead += 1;
  }
  if (c.isPotentialOrgan) row.potentialOrgan += 1;
  if (c.isPotentialEye) row.potentialEye += 1;
  if (c.assessment === "เข้าเกณฑ์รับบริจาค") row.eligible += 1;
  else row.ineligible += 1;
  if (c.action === "เจรจา") {
    row.negotiated += 1;
    if (c.negotiation === "ยินยอม") row.consented += 1;
    else row.notConsented += 1;
  } else {
    row.notNegotiated += 1;
  }
  if (c.summary === "จัดเก็บ") {
    row.retrieved += 1;
    if (c.donationType === "Organ & Eye") row.organAndEye += 1;
    else if (c.donationType === "Organ") row.organOnly += 1;
    else if (c.donationType === "Eye") row.eyeOnly += 1;
  } else {
    row.notRetrieved += 1;
  }
}

function sumMatrixTotals(matrix, extraProps = {}) {
  const totals = createEmptyMetricRow(extraProps);
  Object.values(matrix).forEach(r => {
    totals.count += r.count;
    totals.gcs2t += r.gcs2t;
    totals.cardiacDead += r.cardiacDead;
    totals.potentialOrgan += r.potentialOrgan;
    totals.potentialEye += r.potentialEye;
    totals.eligible += r.eligible;
    totals.ineligible += r.ineligible;
    totals.negotiated += r.negotiated;
    totals.notNegotiated += r.notNegotiated;
    totals.consented += r.consented;
    totals.notConsented += r.notConsented;
    totals.retrieved += r.retrieved;
    totals.notRetrieved += r.notRetrieved;
    totals.organOnly += r.organOnly;
    totals.eyeOnly += r.eyeOnly;
    totals.organAndEye += r.organAndEye;
  });
  return totals;
}

// Compute Department Summary Table Row
function computeSummaryMatrix(filteredCases) {
  const matrix = {};
  departments.forEach(dept => {
    matrix[dept] = createEmptyMetricRow({ dept });
  });

  filteredCases.forEach(c => {
    let targetDept = departments.find(d => cleanDept(d) === cleanDept(c.dept));
    if (!targetDept) {
      targetDept = c.dept || "อื่นๆ";
      if (!matrix[targetDept]) {
        matrix[targetDept] = createEmptyMetricRow({ dept: targetDept });
      }
    }
    accumulateCaseMetrics(matrix[targetDept], c);
  });

  const totals = sumMatrixTotals(matrix, { dept: "รวม" });
  return { matrix, totals };
}

function getPeriodMonthKeys(periodCases = []) {
  const activePeriod = periods.find(p => p.id === currentFilterPeriod);
  const monthKeys = [];
  if (activePeriod && activePeriod.startDate && activePeriod.endDate) {
    let curYear = parseInt(activePeriod.startDate.slice(0, 4), 10);
    let curMonth = parseInt(activePeriod.startDate.slice(5, 7), 10);
    const endYM = activePeriod.endDate.slice(0, 7);
    let guard = 0;
    while (guard < 36) {
      const ym = `${curYear}-${String(curMonth).padStart(2, "0")}`;
      monthKeys.push(ym);
      if (ym >= endYM) break;
      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
      guard += 1;
    }
  }
  periodCases.forEach(c => {
    if (c.date && c.date.length >= 7) {
      const ym = c.date.slice(0, 7);
      if (!monthKeys.includes(ym)) monthKeys.push(ym);
    }
  });
  return monthKeys.sort();
}

function computeMonthlyMatrix(periodCases) {
  const matrix = {};
  const monthKeys = getPeriodMonthKeys(periodCases);
  monthKeys.forEach(ym => {
    matrix[ym] = createEmptyMetricRow({ ym, label: formatThaiMonth(ym) });
  });

  periodCases.forEach(c => {
    if (!c.date || c.date.length < 7) return;
    const ym = c.date.slice(0, 7);
    if (!matrix[ym]) {
      matrix[ym] = createEmptyMetricRow({ ym, label: formatThaiMonth(ym) });
    }
    accumulateCaseMetrics(matrix[ym], c);
  });

  const totals = sumMatrixTotals(matrix, { ym: "total", label: "รวมทั้งช่วงเวลา" });
  return { matrix, totals };
}

// UI State & Filters
let currentFilterDept = "all";
let currentFilterPeriod = "fy70"; // default to current fiscal year (2570)
let currentFilterMonth = "all"; // 'all' or 'YYYY-MM'
let currentSearch = "";

function findPeriodForDate(dateStr) {
  if (!dateStr) return null;
  return periods.find(p => (!p.startDate || dateStr >= p.startDate) && (!p.endDate || dateStr <= p.endDate)) || null;
}

function getDefaultActivePeriodId() {
  const today = new Date().toISOString().slice(0, 10);
  const matchingToday = findPeriodForDate(today);
  if (matchingToday) return matchingToday.id;
  if (periods.some(p => p.id === "fy70")) return "fy70";
  return periods.length > 0 ? periods[periods.length - 1].id : "all";
}

// Filter cases based on global filters
function getFilteredCases(ignoreMonth = false) {
  return cases.filter(c => {
    // Dept filter
    if (currentFilterDept !== "all" && cleanDept(c.dept) !== cleanDept(currentFilterDept)) {
      return false;
    }

    // Period filter (dynamic from periods list, separated strictly by fiscal year)
    if (currentFilterPeriod !== "all") {
      const periodObj = periods.find(p => p.id === currentFilterPeriod);
      if (periodObj) {
        if (c.date) {
          if (periodObj.startDate && c.date < periodObj.startDate) return false;
          if (periodObj.endDate && c.date > periodObj.endDate) return false;
        } else if (c.periodId !== periodObj.id) {
          return false;
        }
      }
    }

    // Month filter (YYYY-MM)
    if (!ignoreMonth && currentFilterMonth !== "all") {
      if (!c.date || c.date.slice(0, 7) !== currentFilterMonth) {
        return false;
      }
    }

    // Search query
    if (currentSearch) {
      const q = currentSearch.toLowerCase();
      const match = (
        (c.id && c.id.toLowerCase().includes(q)) ||
        (c.hn && c.hn.toLowerCase().includes(q)) ||
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.dept && c.dept.toLowerCase().includes(q)) ||
        (c.diagnosis && c.diagnosis.toLowerCase().includes(q)) ||
        (c.donationType && c.donationType.toLowerCase().includes(q))
      );
      if (!match) return false;
    }

    return true;
  });
}

// Render Master Summary Table
function renderMasterTable() {
  const filtered = getFilteredCases();
  const { matrix, totals } = computeSummaryMatrix(filtered);

  const tbody = document.getElementById("master-table-body");
  const tfoot = document.getElementById("master-table-foot");
  if (!tbody || !tfoot) return;

  tbody.innerHTML = "";
  
  Object.keys(matrix).forEach(dept => {
    const row = matrix[dept];
    const tr = document.createElement("tr");

    const formatCell = (val) => val > 0 ? `<span class="badge-count">${val}</span>` : `<span class="badge-zero">0</span>`;

    tr.innerHTML = `
      <td><strong>${dept}</strong></td>
      <td>${row.count > 0 ? `<strong>${row.count}</strong>` : `<span class="badge-zero">0</span>`}</td>
      <td>${formatCell(row.gcs2t)}</td>
      <td>${formatCell(row.cardiacDead)}</td>
      <td>${formatCell(row.potentialOrgan)}</td>
      <td>${formatCell(row.potentialEye)}</td>
      <td>${formatCell(row.eligible)}</td>
      <td>${formatCell(row.ineligible)}</td>
      <td>${formatCell(row.negotiated)}</td>
      <td>${formatCell(row.notNegotiated)}</td>
      <td>${formatCell(row.consented)}</td>
      <td>${formatCell(row.notConsented)}</td>
      <td>${formatCell(row.retrieved)}</td>
      <td>${formatCell(row.notRetrieved)}</td>
      <td>${formatCell(row.organOnly)}</td>
      <td>${formatCell(row.eyeOnly)}</td>
      <td>${formatCell(row.organAndEye)}</td>
    `;
    tbody.appendChild(tr);
  });

  // Footer Totals
  tfoot.innerHTML = `
    <tr>
      <td><strong>รวม</strong></td>
      <td><strong>${totals.count}</strong></td>
      <td><strong>${totals.gcs2t}</strong></td>
      <td><strong>${totals.cardiacDead}</strong></td>
      <td><strong>${totals.potentialOrgan}</strong></td>
      <td><strong>${totals.potentialEye}</strong></td>
      <td><strong>${totals.eligible}</strong></td>
      <td><strong>${totals.ineligible}</strong></td>
      <td><strong>${totals.negotiated}</strong></td>
      <td><strong>${totals.notNegotiated}</strong></td>
      <td><strong>${totals.consented}</strong></td>
      <td><strong>${totals.notConsented}</strong></td>
      <td><strong>${totals.retrieved}</strong></td>
      <td><strong>${totals.notRetrieved}</strong></td>
      <td><strong>${totals.organOnly}</strong></td>
      <td><strong>${totals.eyeOnly}</strong></td>
      <td><strong>${totals.organAndEye}</strong></td>
    </tr>
  `;

  // Update KPI Cards & Charts
  updateDashboardKPIs(totals, filtered.length);
  renderCharts(matrix, totals, filtered);
}

// Render Monthly Summary Table
function renderMonthlyTable() {
  const periodCases = getFilteredCases(true);
  const { matrix, totals } = computeMonthlyMatrix(periodCases);

  const tbody = document.getElementById("monthly-table-body");
  const tfoot = document.getElementById("monthly-table-foot");
  if (!tbody || !tfoot) return;

  tbody.innerHTML = "";
  const formatCell = (val) => val > 0 ? `<span class="badge-count">${val}</span>` : `<span class="badge-zero">0</span>`;

  Object.keys(matrix).forEach(ym => {
    const row = matrix[ym];
    const tr = document.createElement("tr");
    const isSelected = currentFilterMonth === ym;
    if (isSelected) {
      tr.style.background = "var(--primary-light)";
    }
    tr.style.cursor = "pointer";
    tr.title = `คลิกเพื่อกรองดูข้อมูลเฉพาะเดือน ${row.label}`;
    tr.onclick = () => selectMonthById(currentFilterMonth === ym ? "all" : ym);

    tr.innerHTML = `
      <td><strong>${row.label}</strong></td>
      <td>${row.count > 0 ? `<strong>${row.count}</strong>` : `<span class="badge-zero">0</span>`}</td>
      <td>${formatCell(row.gcs2t)}</td>
      <td>${formatCell(row.cardiacDead)}</td>
      <td>${formatCell(row.potentialOrgan)}</td>
      <td>${formatCell(row.potentialEye)}</td>
      <td>${formatCell(row.eligible)}</td>
      <td>${formatCell(row.ineligible)}</td>
      <td>${formatCell(row.negotiated)}</td>
      <td>${formatCell(row.notNegotiated)}</td>
      <td>${formatCell(row.consented)}</td>
      <td>${formatCell(row.notConsented)}</td>
      <td>${formatCell(row.retrieved)}</td>
      <td>${formatCell(row.notRetrieved)}</td>
      <td>${formatCell(row.organOnly)}</td>
      <td>${formatCell(row.eyeOnly)}</td>
      <td>${formatCell(row.organAndEye)}</td>
    `;
    tbody.appendChild(tr);
  });

  tfoot.innerHTML = `
    <tr>
      <td><strong>${totals.label}</strong></td>
      <td><strong>${totals.count}</strong></td>
      <td><strong>${totals.gcs2t}</strong></td>
      <td><strong>${totals.cardiacDead}</strong></td>
      <td><strong>${totals.potentialOrgan}</strong></td>
      <td><strong>${totals.potentialEye}</strong></td>
      <td><strong>${totals.eligible}</strong></td>
      <td><strong>${totals.ineligible}</strong></td>
      <td><strong>${totals.negotiated}</strong></td>
      <td><strong>${totals.notNegotiated}</strong></td>
      <td><strong>${totals.consented}</strong></td>
      <td><strong>${totals.notConsented}</strong></td>
      <td><strong>${totals.retrieved}</strong></td>
      <td><strong>${totals.notRetrieved}</strong></td>
      <td><strong>${totals.organOnly}</strong></td>
      <td><strong>${totals.eyeOnly}</strong></td>
      <td><strong>${totals.organAndEye}</strong></td>
    </tr>
  `;
}

function exportMonthlyTableCSV() {
  const periodCases = getFilteredCases(true);
  const { matrix, totals } = computeMonthlyMatrix(periodCases);
  const activePeriod = periods.find(p => p.id === currentFilterPeriod);
  const periodShort = activePeriod ? activePeriod.shortLabel : "ทั้งหมด";

  let csvContent = "\uFEFF";
  csvContent += `${periodShort} (รายเดือน),,รับแจ้ง,,status,,ผลการประเมิน,,การดำเนินการ,,ผลการเจรจา,,สรุป,,Donation,,\n`;
  csvContent += "เดือน/ปี,จำนวน(ราย),GCS 2T,cardiac Dead,Potential organ donor,Potential eye donor,เข้าเกณฑ์รับบริจาค,ไม่เข้าเกณฑ์บริจาค,เจรจา,ไม่ได้เจรจา,ยินยอม,ไม่ยินยอม,จัดเก็บ,ไม่ได้จัดเก็บ,Organ,Eye,Organ & Eye\n";

  Object.keys(matrix).forEach(ym => {
    const r = matrix[ym];
    csvContent += `"${r.label}",${r.count},${r.gcs2t},${r.cardiacDead},${r.potentialOrgan},${r.potentialEye},${r.eligible},${r.ineligible},${r.negotiated},${r.notNegotiated},${r.consented},${r.notConsented},${r.retrieved},${r.notRetrieved},${r.organOnly},${r.eyeOnly},${r.organAndEye}\n`;
  });

  csvContent += `"${totals.label}",${totals.count},${totals.gcs2t},${totals.cardiacDead},${totals.potentialOrgan},${totals.potentialEye},${totals.eligible},${totals.ineligible},${totals.negotiated},${totals.notNegotiated},${totals.consented},${totals.notConsented},${totals.retrieved},${totals.notRetrieved},${totals.organOnly},${totals.eyeOnly},${totals.organAndEye}\n`;

  downloadFile(csvContent, `Potential_Donor_Monthly_${periodShort}.csv`, "text/csv;charset=utf-8;");
  showToast(`ส่งออกตารางสรุปรายเดือน (${periodShort}) สำเร็จ`, "success");
}

// Update KPI Cards
function updateDashboardKPIs(totals, totalCasesCount) {
  const elTotalNotified = document.getElementById("kpi-total-notified");
  const elEligible = document.getElementById("kpi-eligible");
  const elApproached = document.getElementById("kpi-approached");
  const elConsented = document.getElementById("kpi-consented");
  const elRetrieved = document.getElementById("kpi-retrieved");
  const elOrganEye = document.getElementById("kpi-organ-eye");

  if (elTotalNotified) elTotalNotified.innerText = totals.count;
  if (elEligible) {
    const rate = totals.count > 0 ? Math.round((totals.eligible / totals.count) * 100) : 0;
    elEligible.innerText = totals.eligible;
    const sub = document.getElementById("kpi-sub-eligible");
    if (sub) sub.innerText = `${rate}% ของการรับแจ้ง`;
  }
  if (elApproached) {
    const rate = totals.eligible > 0 ? Math.round((totals.negotiated / totals.eligible) * 100) : 0;
    elApproached.innerText = totals.negotiated;
    const sub = document.getElementById("kpi-sub-approached");
    if (sub) sub.innerText = `${rate}% ของเคสเข้าเกณฑ์`;
  }
  if (elConsented) {
    const rate = totals.negotiated > 0 ? Math.round((totals.consented / totals.negotiated) * 100) : 0;
    elConsented.innerText = totals.consented;
    const sub = document.getElementById("kpi-sub-consented");
    if (sub) sub.innerText = `${rate}% ของการเจรจา`;
  }
  if (elRetrieved) {
    const rate = totals.consented > 0 ? Math.round((totals.retrieved / totals.consented) * 100) : 0;
    elRetrieved.innerText = totals.retrieved;
    const sub = document.getElementById("kpi-sub-retrieved");
    if (sub) sub.innerText = `${rate}% ของเคสยินยอม`;
  }
  if (elOrganEye) {
    elOrganEye.innerText = `${totals.organOnly + totals.organAndEye} / ${totals.eyeOnly + totals.organAndEye}`;
    const sub = document.getElementById("kpi-sub-organ-eye");
    if (sub) sub.innerText = `Organ: ${totals.organOnly + totals.organAndEye} | Eye: ${totals.eyeOnly + totals.organAndEye}`;
  }

  // Update Funnel Bars
  updateFunnelDisplay(totals);
}

let currentFunnelMode = localStorage.getItem("potential_donor_funnel_mode_v1") || "flow";
let chartModes = {
  dept: localStorage.getItem("potential_donor_chart_dept_v1") || "bar",
  monthly: localStorage.getItem("potential_donor_chart_monthly_v1") || "area",
  donut: localStorage.getItem("potential_donor_chart_donut_v1") || "doughnut"
};
let lastDashboardTotals = null;
let lastDashboardMatrix = null;

function setFunnelMode(mode) {
  currentFunnelMode = mode;
  localStorage.setItem("potential_donor_funnel_mode_v1", mode);
  document.querySelectorAll("#funnel-mode-switcher .chart-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.funnelMode === mode);
  });
  if (lastDashboardTotals) updateFunnelDisplay(lastDashboardTotals);
}

function setChartMode(chartKey, mode) {
  chartModes[chartKey] = mode;
  localStorage.setItem(`potential_donor_chart_${chartKey}_v1`, mode);
  syncChartSwitcherButtons();
  if (lastDashboardMatrix && lastDashboardTotals) {
    renderCharts(lastDashboardMatrix, lastDashboardTotals);
  }
}

function syncChartSwitcherButtons() {
  document.querySelectorAll("#funnel-mode-switcher .chart-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.funnelMode === currentFunnelMode);
  });
  document.querySelectorAll("#dept-chart-switcher .chart-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.chartMode === chartModes.dept);
  });
  document.querySelectorAll("#monthly-chart-switcher .chart-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.chartMode === chartModes.monthly);
  });
  document.querySelectorAll("#donut-chart-switcher .chart-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.chartMode === chartModes.donut);
  });
}

function updateFunnelDisplay(totals) {
  lastDashboardTotals = totals;
  syncChartSwitcherButtons();
  const container = document.getElementById("funnel-dynamic-container");
  if (!container) return;

  const total = totals.count || 1;
  const steps = [
    {
      icon: "📢",
      short: "1. รับแจ้ง",
      sub: "Notified",
      val: totals.count,
      base: totals.count,
      baseText: "ฐานเริ่มต้น",
      grad: "linear-gradient(135deg, #0d9488, #14b8a6)",
      color: "#0d9488"
    },
    {
      icon: "🎯",
      short: "2. เข้าเกณฑ์",
      sub: "Eligible",
      val: totals.eligible,
      base: totals.count,
      baseText: "ของรับแจ้ง",
      grad: "linear-gradient(135deg, #0284c7, #38bdf8)",
      color: "#0284c7"
    },
    {
      icon: "🤝",
      short: "3. เจรจา",
      sub: "Approached",
      val: totals.negotiated,
      base: totals.eligible,
      baseText: "ของเข้าเกณฑ์",
      grad: "linear-gradient(135deg, #7c3aed, #a78bfa)",
      color: "#8b5cf6"
    },
    {
      icon: "✍️",
      short: "4. ยินยอม",
      sub: "Consented",
      val: totals.consented,
      base: totals.negotiated,
      baseText: "ของการเจรจา",
      grad: "linear-gradient(135deg, #d97706, #fbbf24)",
      color: "#f59e0b"
    },
    {
      icon: "💖",
      short: "5. จัดเก็บสำเร็จ",
      sub: "Retrieved",
      val: totals.retrieved,
      base: totals.consented,
      baseText: "ของยินยอม",
      grad: "linear-gradient(135deg, #059669, #34d399)",
      color: "#10b981"
    }
  ];

  if (currentFunnelMode === "flow") {
    container.innerHTML = `<div class="pathway-flow-grid">${steps.map((s, idx) => {
      const pct = s.base > 0 ? Math.round((s.val / s.base) * 100) : 0;
      const barWidth = totals.count > 0 ? Math.max(6, Math.round((s.val / total) * 100)) : 0;
      return `
        <div class="pathway-step-card" style="--step-delay: ${idx * 90}ms;">
          <div class="pathway-step-top">
            <span class="pathway-step-badge">${s.icon} ${s.short}</span>
            <span class="pathway-rate-pill" style="background: ${s.grad};">${pct}%</span>
          </div>
          <div class="pathway-step-value">${s.val}<span class="pathway-step-unit">ราย</span></div>
          <div class="pathway-progress-track">
            <div class="pathway-progress-fill" style="width: ${barWidth}%; background: ${s.grad}; --step-delay: ${idx * 90}ms;"></div>
          </div>
          <div class="pathway-step-sub">${s.sub} • ${pct}% ${s.baseText}</div>
        </div>
      `;
    }).join("")}</div>`;
  } else if (currentFunnelMode === "pyramid") {
    container.innerHTML = `<div class="pyramid-funnel-list">${steps.map((s, idx) => {
      const pct = s.base > 0 ? Math.round((s.val / s.base) * 100) : 0;
      const widthPct = totals.count > 0 ? Math.max(18, Math.round((s.val / total) * 100)) : 18;
      return `
        <div class="pyramid-row">
          <div class="pyramid-label">${s.icon} ${s.short}</div>
          <div class="pyramid-track">
            <div class="pyramid-bar" style="width: ${widthPct}%; background: ${s.grad}; --step-delay: ${idx * 90}ms;">${s.val} ราย</div>
          </div>
          <div class="pyramid-rate">${pct}%</div>
        </div>
      `;
    }).join("")}</div>`;
  } else {
    container.innerHTML = `<div class="glass-bars-list">${steps.map((s, idx) => {
      const pct = s.base > 0 ? Math.round((s.val / s.base) * 100) : 0;
      const widthPct = totals.count > 0 ? Math.max(10, Math.round((s.val / total) * 100)) : 0;
      return `
        <div class="glass-bar-row">
          <div class="glass-bar-label">${s.icon} ${s.short}</div>
          <div class="glass-bar-track">
            <div class="glass-bar-fill" style="width: ${widthPct}%; background: ${s.grad}; --step-delay: ${idx * 90}ms;">${s.val} ราย</div>
          </div>
          <div class="pyramid-rate">${pct}%</div>
        </div>
      `;
    }).join("")}</div>`;
  }
}

// Render Charts (Top Depts, Monthly Trend & Donation Types)
function renderCharts(matrix, totals) {
  lastDashboardMatrix = matrix;
  lastDashboardTotals = totals;
  syncChartSwitcherButtons();
  const hasChartJs = typeof Chart !== "undefined";

  if (hasChartJs) {
    renderChartJs(matrix, totals);
  } else {
    renderFallbackCanvasCharts(matrix, totals);
  }
}

let deptBarChart = null;
let monthlyTrendChart = null;
let donationDonutChart = null;

function makeVerticalGradient(ctx, topColor, bottomColor) {
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, topColor);
  g.addColorStop(1, bottomColor);
  return g;
}

function renderChartJs(matrix, totals) {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#cbd5e1" : "#475569";
  const gridColor = isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(148, 163, 184, 0.18)";
  const primaryColor = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#0d9488";

  const glassTooltip = {
    backgroundColor: isDark ? "rgba(15, 23, 42, 0.9)" : "rgba(255, 255, 255, 0.95)",
    titleColor: isDark ? "#f8fafc" : "#0f172a",
    bodyColor: isDark ? "#e2e8f0" : "#334155",
    borderColor: isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 23, 42, 0.08)",
    borderWidth: 1,
    cornerRadius: 12,
    padding: 12,
    boxPadding: 5
  };

  const baseLegend = {
    position: "top",
    labels: {
      color: textColor,
      usePointStyle: true,
      pointStyle: "circle",
      padding: 16,
      font: { family: "Sarabun", weight: "600", size: 12 }
    }
  };

  // 1. Top Departments Chart (Vertical Bar / Horizontal Bar / Smooth Line)
  const sortedDepts = Object.values(matrix)
    .filter(d => d.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const deptLabels = sortedDepts.map(d => d.dept);
  const deptData = sortedDepts.map(d => d.count);
  const deptRetrieved = sortedDepts.map(d => d.retrieved);

  const ctxDeptEl = document.getElementById("chart-departments");
  if (ctxDeptEl) {
    if (deptBarChart) deptBarChart.destroy();
    const ctx2d = ctxDeptEl.getContext("2d");
    const mode = chartModes.dept;
    const isLine = mode === "line";
    const isHorizontal = mode === "hbar";

    deptBarChart = new Chart(ctxDeptEl, {
      type: isLine ? "line" : "bar",
      data: {
        labels: deptLabels.length ? deptLabels : ["ไม่มีข้อมูล"],
        datasets: [
          {
            label: "จำนวนรับแจ้ง (ราย)",
            data: deptData.length ? deptData : [0],
            backgroundColor: isLine ? makeVerticalGradient(ctx2d, "rgba(14, 165, 233, 0.35)", "rgba(14, 165, 233, 0.02)") : primaryColor,
            borderColor: primaryColor,
            borderWidth: isLine ? 3 : 0,
            fill: isLine,
            tension: 0.4,
            pointRadius: isLine ? 4 : 0,
            pointHoverRadius: 6,
            borderRadius: isLine ? 0 : 10,
            borderSkipped: false
          },
          {
            label: "จัดเก็บสำเร็จ (ราย)",
            data: deptRetrieved.length ? deptRetrieved : [0],
            backgroundColor: isLine ? makeVerticalGradient(ctx2d, "rgba(16, 185, 129, 0.32)", "rgba(16, 185, 129, 0.02)") : "#10b981",
            borderColor: "#10b981",
            borderWidth: isLine ? 3 : 0,
            fill: isLine,
            tension: 0.4,
            pointRadius: isLine ? 4 : 0,
            pointHoverRadius: 6,
            borderRadius: isLine ? 0 : 10,
            borderSkipped: false
          }
        ]
      },
      options: {
        indexAxis: isHorizontal ? "y" : "x",
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 900,
          easing: "easeOutQuart",
          delay: (ctx) => (ctx.type === "data" && ctx.mode === "default" ? ctx.dataIndex * 45 : 0)
        },
        plugins: {
          legend: baseLegend,
          tooltip: glassTooltip
        },
        scales: {
          x: {
            beginAtZero: isHorizontal,
            ticks: { precision: isHorizontal ? 0 : undefined, color: textColor },
            grid: { color: gridColor },
            border: { display: false, dash: [4, 4] }
          },
          y: {
            beginAtZero: !isHorizontal,
            ticks: { precision: !isHorizontal ? 0 : undefined, color: textColor },
            grid: { color: gridColor },
            border: { display: false, dash: [4, 4] }
          }
        }
      }
    });
  }

  // 2. Monthly Trend Chart (Smooth Area / Grouped Bar / Stacked Bar)
  const ctxMonthlyEl = document.getElementById("chart-monthly");
  if (ctxMonthlyEl) {
    if (monthlyTrendChart) monthlyTrendChart.destroy();
    const ctx2dM = ctxMonthlyEl.getContext("2d");
    const { matrix: monthlyMatrix } = computeMonthlyMatrix(getFilteredCases(true));
    const monthRows = Object.values(monthlyMatrix);
    const monthLabels = monthRows.map(m => m.label);
    const mMode = chartModes.monthly;
    const isArea = mMode === "area";
    const isStacked = mMode === "stacked";

    monthlyTrendChart = new Chart(ctxMonthlyEl, {
      type: isArea ? "line" : "bar",
      data: {
        labels: monthLabels.length ? monthLabels : ["ไม่มีข้อมูล"],
        datasets: [
          {
            label: "รับแจ้ง (ราย)",
            data: monthRows.length ? monthRows.map(m => m.count) : [0],
            backgroundColor: isArea ? makeVerticalGradient(ctx2dM, "rgba(13, 148, 136, 0.28)", "rgba(13, 148, 136, 0.0)") : primaryColor,
            borderColor: primaryColor,
            borderWidth: isArea ? 3 : 0,
            fill: isArea,
            tension: 0.42,
            pointRadius: isArea ? 4 : 0,
            pointHoverRadius: 6,
            borderRadius: isArea ? 0 : 8
          },
          {
            label: "เข้าเกณฑ์ (ราย)",
            data: monthRows.length ? monthRows.map(m => m.eligible) : [0],
            backgroundColor: isArea ? makeVerticalGradient(ctx2dM, "rgba(2, 132, 199, 0.22)", "rgba(2, 132, 199, 0.0)") : "#0284c7",
            borderColor: "#0284c7",
            borderWidth: isArea ? 2.5 : 0,
            fill: isArea,
            tension: 0.42,
            pointRadius: isArea ? 3.5 : 0,
            pointHoverRadius: 6,
            borderRadius: isArea ? 0 : 8
          },
          {
            label: "ยินยอม (ราย)",
            data: monthRows.length ? monthRows.map(m => m.consented) : [0],
            backgroundColor: isArea ? makeVerticalGradient(ctx2dM, "rgba(245, 158, 11, 0.2)", "rgba(245, 158, 11, 0.0)") : "#f59e0b",
            borderColor: "#f59e0b",
            borderWidth: isArea ? 2.5 : 0,
            fill: isArea,
            tension: 0.42,
            pointRadius: isArea ? 3.5 : 0,
            pointHoverRadius: 6,
            borderRadius: isArea ? 0 : 8
          },
          {
            label: "จัดเก็บสำเร็จ (ราย)",
            data: monthRows.length ? monthRows.map(m => m.retrieved) : [0],
            backgroundColor: isArea ? makeVerticalGradient(ctx2dM, "rgba(16, 185, 129, 0.3)", "rgba(16, 185, 129, 0.0)") : "#10b981",
            borderColor: "#10b981",
            borderWidth: isArea ? 3 : 0,
            fill: isArea,
            tension: 0.42,
            pointRadius: isArea ? 4 : 0,
            pointHoverRadius: 6,
            borderRadius: isArea ? 0 : 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        animation: {
          duration: 950,
          easing: "easeOutQuart",
          delay: (ctx) => (ctx.type === "data" && ctx.mode === "default" ? ctx.dataIndex * 55 : 0)
        },
        plugins: {
          legend: baseLegend,
          tooltip: glassTooltip
        },
        scales: {
          x: {
            stacked: isStacked,
            ticks: { color: textColor },
            grid: { color: gridColor }
          },
          y: {
            stacked: isStacked,
            beginAtZero: true,
            ticks: { precision: 0, color: textColor },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  // 3. Donation Type Chart (Doughnut / Pie / Polar Area)
  const ctxDonut = document.getElementById("chart-donation-types");
  if (ctxDonut) {
    if (donationDonutChart) donationDonutChart.destroy();
    const donorCounts = [totals.organOnly, totals.eyeOnly, totals.organAndEye];
    const totalDonors = donorCounts.reduce((a, b) => a + b, 0);
    const dMode = chartModes.donut;

    donationDonutChart = new Chart(ctxDonut, {
      type: dMode,
      data: {
        labels: ["Organ Only", "Eye Only", "Organ & Eye"],
        datasets: [
          {
            data: totalDonors > 0 ? donorCounts : [1],
            backgroundColor: totalDonors > 0 ? [primaryColor, "#f59e0b", "#10b981"] : [isDark ? "#334155" : "#e2e8f0"],
            borderWidth: dMode === "polarArea" ? 2 : 3,
            borderColor: isDark ? "rgba(15, 23, 42, 0.85)" : "#ffffff",
            borderRadius: dMode === "doughnut" ? 8 : 0,
            hoverOffset: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: dMode === "doughnut" ? "66%" : undefined,
        scales: dMode === "polarArea" ? {
          r: {
            ticks: { display: false },
            grid: { color: gridColor }
          }
        } : undefined,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: "circle",
              padding: 16,
              font: { family: "Sarabun", weight: "600", size: 12 }
            }
          },
          tooltip: glassTooltip
        }
      }
    });
  }
}

// Fallback HTML/Canvas charts if offline without CDN
function renderFallbackCanvasCharts(matrix, totals) {
  const container = document.getElementById("chart-departments-container");
  if (container) {
    const sorted = Object.values(matrix)
      .filter(d => d.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);

    const max = sorted.length ? Math.max(...sorted.map(s => s.count)) : 1;

    let html = `<div style="display:flex; flex-direction:column; gap:8px; padding-top:10px;">`;
    sorted.forEach(s => {
      const pct = Math.round((s.count / max) * 100);
      html += `
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="width:90px; font-weight:600; font-size:12px;">${s.dept}</span>
          <div style="flex:1; background:#e2e8f0; height:20px; border-radius:4px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:#0d9488; color:white; font-size:11px; font-weight:bold; padding-left:6px; display:flex; align-items:center;">
              ${s.count} ราย (จัดเก็บ ${s.retrieved})
            </div>
          </div>
        </div>
      `;
    });
    html += `</div>`;
    container.innerHTML = html;
  }
}

// Render Case Registry Data Table
function renderCaseTable() {
  const tbody = document.getElementById("case-table-body");
  if (!tbody) return;

  const filtered = getFilteredCases();
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:30px; color:#64748b;">ไม่พบข้อมูลเคสตามเงื่อนไขที่เลือก</td></tr>`;
    return;
  }

  // Sort descending by date
  filtered.sort((a, b) => (b.date + (b.time || "")) > (a.date + (a.time || "")) ? 1 : -1);

  filtered.forEach((c, idx) => {
    const tr = document.createElement("tr");

    let statusBadges = [];
    if (c.isPotentialOrgan) statusBadges.push(`<span class="badge badge-info">Organ</span>`);
    if (c.isPotentialEye) statusBadges.push(`<span class="badge badge-warning">Eye</span>`);

    let assessBadge = c.assessment === "เข้าเกณฑ์รับบริจาค" 
      ? `<span class="badge badge-success">เข้าเกณฑ์</span>` 
      : `<span class="badge badge-danger">ไม่เข้าเกณฑ์</span>`;

    let actionBadge = c.action === "เจรจา" 
      ? `<span class="badge badge-info">เจรจา</span>` 
      : `<span class="badge badge-zero">ไม่ได้เจรจา</span>`;

    let consentBadge = c.action === "เจรจา" 
      ? (c.negotiation === "ยินยอม" 
          ? `<span class="badge badge-success">ยินยอม</span>` 
          : `<span class="badge badge-danger">ไม่ยินยอม</span>`)
      : `<span class="badge-zero">-</span>`;

    let summaryBadge = c.summary === "จัดเก็บ"
      ? `<span class="badge badge-success">✓ จัดเก็บ (${c.donationType})</span>`
      : `<span class="badge badge-danger">ไม่ได้จัดเก็บ</span>`;

    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>
        <strong>${c.id || "-"}</strong><br>
        <small style="color:#64748b;">${c.date} ${c.time || ""}</small>
      </td>
      <td>
        <span class="badge badge-purple">${c.dept}</span><br>
        <small style="color:#475569;">HN: ${c.hn || "-"} | ${c.gender || ""}${c.age ? ` (${c.age} ปี)` : ""}</small>
      </td>
      <td><strong>${c.notifyType}</strong></td>
      <td>${statusBadges.join(" ")}</td>
      <td>${assessBadge}</td>
      <td>${actionBadge}</td>
      <td>${consentBadge}</td>
      <td>${summaryBadge}</td>
      <td>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-secondary btn-sm" onclick="viewCaseDetail('${c.id}')" title="ดูรายละเอียด">👁️</button>
          ${isAdminLoggedIn() ? `
          <button class="btn btn-secondary btn-sm" onclick="editCase('${c.id}')" title="แก้ไข">✏️</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCase('${c.id}')" title="ลบ">🗑️</button>
          ` : ''}
        </div>
      </td>
    `;

    tbody.appendChild(tr);
  });

  const caseCountSpan = document.getElementById("case-count-display");
  if (caseCountSpan) caseCountSpan.innerText = `แสดงทั้งหมด ${filtered.length} เคส`;
}

// Modal Form Handling
function openNewCaseModal() {
  if (!isAdminLoggedIn()) {
    showToast("กรุณาเข้าสู่ระบบแอดมินเพื่อลงข้อมูลเคสใหม่", "info");
    openAdminLoginModal();
    return;
  }
  editingCaseId = null;
  document.getElementById("case-modal-title").innerText = "➕ บันทึกข้อมูลเคส Potential Donor ใหม่";
  document.getElementById("case-form").reset();

  // Set default date & time (match active period if today is outside it)
  const now = new Date();
  let defaultDate = now.toISOString().slice(0, 10);
  if (currentFilterPeriod !== "all") {
    const activePeriod = periods.find(p => p.id === currentFilterPeriod);
    if (activePeriod) {
      if ((activePeriod.startDate && defaultDate < activePeriod.startDate) ||
          (activePeriod.endDate && defaultDate > activePeriod.endDate)) {
        defaultDate = activePeriod.endDate || activePeriod.startDate || defaultDate;
      }
    }
  }
  document.getElementById("form-date").value = defaultDate;
  document.getElementById("form-time").value = now.toTimeString().slice(0, 5);

  // Generate unique ID based on selected date's month
  const dateStr = defaultDate.slice(0, 7).replace("-", "");
  const monthCount = cases.filter(c => c.id && c.id.startsWith(`CASE-${dateStr}-`)).length;
  let seq = monthCount + 1;
  let newId = `CASE-${dateStr}-${String(seq).padStart(3, "0")}`;
  while (cases.some(c => c.id === newId)) {
    seq += 1;
    newId = `CASE-${dateStr}-${String(seq).padStart(3, "0")}`;
  }
  document.getElementById("form-id").value = newId;
  updateFormPeriodHint();

  // Reset conditional fields
  handleAssessmentChange();
  handleActionChange();
  handleNegotiationChange();
  handleSummaryChange();

  document.getElementById("case-modal").classList.add("active");
}

function closeModal() {
  document.getElementById("case-modal").classList.remove("active");
  document.getElementById("detail-modal").classList.remove("active");
  editingCaseId = null;
}

function editCase(id) {
  if (!isAdminLoggedIn()) {
    showToast("กรุณาเข้าสู่ระบบแอดมินเพื่อแก้ไขข้อมูลเคส", "info");
    openAdminLoginModal();
    return;
  }
  const c = cases.find(item => item.id === id);
  if (!c) return;

  editingCaseId = id;
  document.getElementById("case-modal-title").innerText = `✏️ แก้ไขข้อมูลเคส: ${c.id}`;

  document.getElementById("form-id").value = c.id;
  document.getElementById("form-date").value = c.date || "";
  document.getElementById("form-time").value = c.time || "";
  document.getElementById("form-dept").value = c.dept || "ER";
  document.getElementById("form-hn").value = c.hn || "";
  document.getElementById("form-name").value = c.name || "";
  document.getElementById("form-age").value = c.age || "";
  document.getElementById("form-gender").value = c.gender || "ชาย";
  document.getElementById("form-diagnosis").value = c.diagnosis || "";

  // Notify Type
  const notifyRadio = document.querySelector(`input[name="notifyType"][value="${c.notifyType}"]`);
  if (notifyRadio) notifyRadio.checked = true;

  // Potential status
  document.getElementById("form-potential-organ").checked = !!c.isPotentialOrgan;
  document.getElementById("form-potential-eye").checked = !!c.isPotentialEye;

  // Assessment
  const assessRadio = document.querySelector(`input[name="assessment"][value="${c.assessment}"]`);
  if (assessRadio) assessRadio.checked = true;
  document.getElementById("form-ineligible-reason").value = c.ineligibleReason || "";

  // Action
  const actionRadio = document.querySelector(`input[name="action"][value="${c.action}"]`);
  if (actionRadio) actionRadio.checked = true;
  document.getElementById("form-not-action-reason").value = c.notActionReason || "";

  // Negotiation
  const negRadio = document.querySelector(`input[name="negotiation"][value="${c.negotiation}"]`);
  if (negRadio) negRadio.checked = true;
  document.getElementById("form-refusal-reason").value = c.refusalReason || "";

  // Summary
  const summaryRadio = document.querySelector(`input[name="summary"][value="${c.summary}"]`);
  if (summaryRadio) summaryRadio.checked = true;
  document.getElementById("form-not-retrieve-reason").value = c.notRetrieveReason || "";
  document.getElementById("form-donation-type").value = c.donationType || "Organ & Eye";

  // Checkbox organs
  const organCheckboxes = document.querySelectorAll(`input[name="organsDetail"]`);
  organCheckboxes.forEach(cb => {
    cb.checked = (c.organsDetail || []).includes(cb.value);
  });

  document.getElementById("form-notes").value = c.notes || "";
  updateFormPeriodHint();

  // Trigger conditional visibility
  handleAssessmentChange();
  handleActionChange();
  handleNegotiationChange();
  handleSummaryChange();

  document.getElementById("case-modal").classList.add("active");
}

function deleteCase(id) {
  if (!isAdminLoggedIn()) {
    showToast("กรุณาเข้าสู่ระบบแอดมินเพื่อลบข้อมูลเคส", "error");
    openAdminLoginModal();
    return;
  }
  if (confirm(`คุณต้องการลบเคส ${id} ใช่หรือไม่?`)) {
    cases = cases.filter(c => c.id !== id);
    saveToStorage();
    deleteCaseFromCloud(id);
    renderAll();
    showToast(`ลบเคส ${id} สำเร็จ`, "info");
  }
}

// Form Validation and Save
function handleCaseFormSubmit(e) {
  e.preventDefault();
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถบันทึกข้อมูลได้", "error");
    openAdminLoginModal();
    return;
  }

  const id = document.getElementById("form-id").value;
  const date = document.getElementById("form-date").value;
  const time = document.getElementById("form-time").value;
  const dept = document.getElementById("form-dept").value;
  const hn = document.getElementById("form-hn").value.trim();
  const name = document.getElementById("form-name").value.trim();
  const age = document.getElementById("form-age").value ? parseInt(document.getElementById("form-age").value) : "";
  const gender = document.getElementById("form-gender").value;
  const diagnosis = document.getElementById("form-diagnosis").value.trim();

  const notifyType = document.querySelector('input[name="notifyType"]:checked')?.value || "GCS 2T";
  const isPotentialOrgan = document.getElementById("form-potential-organ").checked;
  const isPotentialEye = document.getElementById("form-potential-eye").checked;

  const assessment = document.querySelector('input[name="assessment"]:checked')?.value || "เข้าเกณฑ์รับบริจาค";
  const ineligibleReason = document.getElementById("form-ineligible-reason").value.trim();

  const action = document.querySelector('input[name="action"]:checked')?.value || "เจรจา";
  const notActionReason = document.getElementById("form-not-action-reason").value.trim();

  const negotiation = document.querySelector('input[name="negotiation"]:checked')?.value || "ยินยอม";
  const refusalReason = document.getElementById("form-refusal-reason").value.trim();

  const summary = document.querySelector('input[name="summary"]:checked')?.value || "จัดเก็บ";
  const notRetrieveReason = document.getElementById("form-not-retrieve-reason").value.trim();
  const donationType = summary === "จัดเก็บ" ? document.getElementById("form-donation-type").value : "-";

  // Organs
  const organsDetail = [];
  document.querySelectorAll('input[name="organsDetail"]:checked').forEach(cb => {
    organsDetail.push(cb.value);
  });

  const notes = document.getElementById("form-notes").value.trim();
  const matchedPeriod = findPeriodForDate(date);

  const caseData = {
    id,
    date,
    time,
    periodId: matchedPeriod ? matchedPeriod.id : "",
    dept,
    hn,
    name,
    age,
    gender,
    diagnosis,
    notifyType,
    isPotentialOrgan,
    isPotentialEye,
    assessment,
    ineligibleReason,
    action,
    notActionReason,
    negotiation,
    refusalReason,
    summary,
    notRetrieveReason,
    donationType,
    organsDetail,
    notes
  };

  if (editingCaseId) {
    const idx = cases.findIndex(c => c.id === editingCaseId);
    if (idx !== -1) {
      cases[idx] = caseData;
      showToast(`อัปเดตข้อมูลเคส ${id} เรียบร้อย`, "success");
    }
  } else {
    // Check duplicate ID
    if (cases.some(c => c.id === id)) {
      showToast(`รหัสเคส ${id} มีอยู่ในระบบแล้ว กรุณาเปลี่ยนรหัส`, "error");
      return;
    }
    cases.push(caseData);
    showToast(`บันทึกเคสใหม่ ${id} เรียบร้อย`, "success");
  }

  saveToStorage();
  syncCaseToCloud(caseData);
  closeModal();
  renderAll();
}

// Case Detail View Modal
function viewCaseDetail(id) {
  const c = cases.find(item => item.id === id);
  if (!c) return;

  const detailBody = document.getElementById("detail-modal-body");
  if (!detailBody) return;

  detailBody.innerHTML = `
    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-item-title">รหัสเคส</div>
        <div class="detail-item-val">${c.id}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">วันที่รับแจ้ง / เวลา</div>
        <div class="detail-item-val">${c.date} ${c.time || ""}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">หน่วยงาน / หอผู้ป่วย</div>
        <div class="detail-item-val"><span class="badge badge-purple">${c.dept}</span></div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">ข้อมูลผู้ป่วย</div>
        <div class="detail-item-val">HN: ${c.hn || "-"} | ${c.name || "ไม่ระบุชื่อ"} (${c.gender || "-"}, ${c.age || "-"} ปี)</div>
      </div>
      <div class="detail-item col-span-2">
        <div class="detail-item-title">การวินิจฉัยโรค (Diagnosis)</div>
        <div class="detail-item-val">${c.diagnosis || "-"}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">ประเภทการรับแจ้ง</div>
        <div class="detail-item-val"><strong>${c.notifyType}</strong></div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">Status ศักยภาพการบริจาค</div>
        <div class="detail-item-val">
          ${c.isPotentialOrgan ? `<span class="badge badge-info">Potential Organ</span> ` : ""}
          ${c.isPotentialEye ? `<span class="badge badge-warning">Potential Eye</span>` : ""}
          ${!c.isPotentialOrgan && !c.isPotentialEye ? `<span class="badge-zero">ไม่มี</span>` : ""}
        </div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">ผลการประเมิน</div>
        <div class="detail-item-val">
          ${c.assessment === "เข้าเกณฑ์รับบริจาค" ? `<span class="badge badge-success">เข้าเกณฑ์รับบริจาค</span>` : `<span class="badge badge-danger">ไม่เข้าเกณฑ์บริจาค</span>`}
          ${c.ineligibleReason ? `<div style="font-size:12px; color:#ef4444; margin-top:4px;">เหตุผล: ${c.ineligibleReason}</div>` : ""}
        </div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">การดำเนินการเจรจา</div>
        <div class="detail-item-val">
          ${c.action === "เจรจา" ? `<span class="badge badge-info">เจรจา</span>` : `<span class="badge-zero">ไม่ได้เจรจา</span>`}
          ${c.notActionReason ? `<div style="font-size:12px; color:#64748b; margin-top:4px;">เหตุผล: ${c.notActionReason}</div>` : ""}
        </div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">ผลการเจรจากับญาติ</div>
        <div class="detail-item-val">
          ${c.action === "เจรจา" 
            ? (c.negotiation === "ยินยอม" ? `<span class="badge badge-success">ยินยอม</span>` : `<span class="badge badge-danger">ไม่ยินยอม</span>`)
            : `<span class="badge-zero">-</span>`}
          ${c.refusalReason ? `<div style="font-size:12px; color:#ef4444; margin-top:4px;">เหตุผล: ${c.refusalReason}</div>` : ""}
        </div>
      </div>
      <div class="detail-item">
        <div class="detail-item-title">สรุปผลการจัดเก็บ</div>
        <div class="detail-item-val">
          ${c.summary === "จัดเก็บ" ? `<span class="badge badge-success">✓ จัดเก็บสำเร็จ</span>` : `<span class="badge badge-danger">ไม่ได้จัดเก็บ</span>`}
          ${c.notRetrieveReason ? `<div style="font-size:12px; color:#ef4444; margin-top:4px;">เหตุผล: ${c.notRetrieveReason}</div>` : ""}
        </div>
      </div>
      <div class="detail-item col-span-2">
        <div class="detail-item-title">Donation Type & อวัยวะที่จัดเก็บ</div>
        <div class="detail-item-val">
          <strong>${c.donationType}</strong>
          ${c.organsDetail && c.organsDetail.length ? `<div style="margin-top:6px; display:flex; gap:6px; flex-wrap:wrap;">${c.organsDetail.map(o => `<span class="badge badge-info">${o}</span>`).join(" ")}</div>` : ""}
        </div>
      </div>
      <div class="detail-item col-span-2">
        <div class="detail-item-title">หมายเหตุเพิ่มเติม</div>
        <div class="detail-item-val">${c.notes || "-"}</div>
      </div>
    </div>
  `;

  document.getElementById("detail-modal").classList.add("active");
}

// Conditional Visibility Handlers in Form
function handleAssessmentChange() {
  const isEligible = document.querySelector('input[name="assessment"]:checked')?.value === "เข้าเกณฑ์รับบริจาค";
  const reasonBox = document.getElementById("ineligible-reason-wrapper");
  if (reasonBox) {
    reasonBox.style.display = isEligible ? "none" : "block";
  }
}

function handleActionChange() {
  const isApproached = document.querySelector('input[name="action"]:checked')?.value === "เจรจา";
  const notActionBox = document.getElementById("not-action-reason-wrapper");
  const negotiationSection = document.getElementById("negotiation-section");
  if (notActionBox) {
    notActionBox.style.display = isApproached ? "none" : "block";
  }
  if (negotiationSection) {
    negotiationSection.style.display = isApproached ? "block" : "none";
  }
}

function handleNegotiationChange() {
  const isConsented = document.querySelector('input[name="negotiation"]:checked')?.value === "ยินยอม";
  const refusalBox = document.getElementById("refusal-reason-wrapper");
  const summarySection = document.getElementById("summary-section");
  if (refusalBox) {
    refusalBox.style.display = isConsented ? "none" : "block";
  }
  if (summarySection) {
    // If not consented, typically summary is ไม่ได้จัดเก็บ
    if (!isConsented) {
      const notRetRadio = document.querySelector('input[name="summary"][value="ไม่ได้จัดเก็บ"]');
      if (notRetRadio) notRetRadio.checked = true;
      handleSummaryChange();
    }
  }
}

function handleSummaryChange() {
  const isRetrieved = document.querySelector('input[name="summary"]:checked')?.value === "จัดเก็บ";
  const notRetrieveBox = document.getElementById("not-retrieve-reason-wrapper");
  const donationBox = document.getElementById("donation-type-wrapper");
  if (notRetrieveBox) {
    notRetrieveBox.style.display = isRetrieved ? "none" : "block";
  }
  if (donationBox) {
    donationBox.style.display = isRetrieved ? "block" : "none";
  }
}

// Export Summary Report to CSV
function exportMasterTableCSV() {
  const filtered = getFilteredCases();
  const { matrix, totals } = computeSummaryMatrix(filtered);
  const activePeriod = periods.find(p => p.id === currentFilterPeriod);
  const periodShort = activePeriod ? activePeriod.shortLabel : "ทั้งหมด";

  let csvContent = "\uFEFF"; // BOM for Excel Thai language support
  csvContent += `${periodShort},,รับแจ้ง,,status,,ผลการประเมิน,,การดำเนินการ,,ผลการเจรจา,,สรุป,,Donation,,\n`;
  csvContent += "หน่วยงาน,จำนวน(ราย),GCS 2T,cardiac Dead,Potential organ donor,Potential eye donor,เข้าเกณฑ์รับบริจาค,ไม่เข้าเกณฑ์บริจาค,เจรจา,ไม่ได้เจรจา,ยินยอม ,ไม่ยินยอม ,จัดเก็บ,ไม่ได้จัดเก็บ,Organ ,Eye,Organ & Eye\n";

  Object.keys(matrix).forEach(dept => {
    const r = matrix[dept];
    csvContent += `"${r.dept}",${r.count},${r.gcs2t},${r.cardiacDead},${r.potentialOrgan},${r.potentialEye},${r.eligible},${r.ineligible},${r.negotiated},${r.notNegotiated},${r.consented},${r.notConsented},${r.retrieved},${r.notRetrieved},${r.organOnly},${r.eyeOnly},${r.organAndEye}\n`;
  });

  csvContent += `"${totals.dept}",${totals.count},${totals.gcs2t},${totals.cardiacDead},${totals.potentialOrgan},${totals.potentialEye},${totals.eligible},${totals.ineligible},${totals.negotiated},${totals.notNegotiated},${totals.consented},${totals.notConsented},${totals.retrieved},${totals.notRetrieved},${totals.organOnly},${totals.eyeOnly},${totals.organAndEye}\n`;

  downloadFile(csvContent, `Potential_Donor_Summary_${periodShort}.csv`, "text/csv;charset=utf-8;");
  showToast(`ส่งออกตารางสรุป (${periodShort}) สำเร็จ`, "success");
}

// Export Detailed Cases to CSV
function exportCasesCSV() {
  const filtered = getFilteredCases();
  const activePeriod = periods.find(p => p.id === currentFilterPeriod);
  const periodShort = activePeriod ? activePeriod.shortLabel : "ทั้งหมด";
  let csv = "\uFEFF";
  csv += "รหัสเคส,วันที่,เวลา,หน่วยงาน,HN,ชื่อ-นามสกุล,อายุ,เพศ,Diagnosis,ประเภทรับแจ้ง,Potential Organ,Potential Eye,ผลการประเมิน,เหตุผลไม่เข้าเกณฑ์,การเจรจา,เหตุผลไม่เจรจา,ผลการเจรจา,เหตุผลไม่ยินยอม,สรุปการจัดเก็บ,เหตุผลไม่ได้จัดเก็บ,Donation Type,อวัยวะที่จัดเก็บ,หมายเหตุ\n";

  filtered.forEach(c => {
    const row = [
      c.id,
      c.date,
      c.time,
      `"${c.dept}"`,
      `"${c.hn || ""}"`,
      `"${c.name || ""}"`,
      c.age || "",
      c.gender || "",
      `"${(c.diagnosis || "").replace(/"/g, '""')}"`,
      `"${c.notifyType}"`,
      c.isPotentialOrgan ? "ใช่" : "ไม่ใช่",
      c.isPotentialEye ? "ใช่" : "ไม่ใช่",
      `"${c.assessment}"`,
      `"${(c.ineligibleReason || "").replace(/"/g, '""')}"`,
      `"${c.action}"`,
      `"${(c.notActionReason || "").replace(/"/g, '""')}"`,
      `"${c.negotiation}"`,
      `"${(c.refusalReason || "").replace(/"/g, '""')}"`,
      `"${c.summary}"`,
      `"${(c.notRetrieveReason || "").replace(/"/g, '""')}"`,
      `"${c.donationType}"`,
      `"${(c.organsDetail || []).join(", ")}"`,
      `"${(c.notes || "").replace(/"/g, '""')}"`
    ];
    csv += row.join(",") + "\n";
  });

  downloadFile(csv, `Potential_Donor_Cases_${periodShort}.csv`, "text/csv;charset=utf-8;");
  showToast(`ส่งออกข้อมูลทะเบียนเคส (${periodShort}) สำเร็จ`, "success");
}

// Backup JSON
function exportBackupJSON() {
  const data = {
    exportedAt: new Date().toISOString(),
    version: "1.1",
    cases: cases,
    departments: departments,
    periods: periods
  };
  const jsonStr = JSON.stringify(data, null, 2);
  downloadFile(jsonStr, `Potential_Donor_Backup_${new Date().toISOString().slice(0, 10)}.json`, "application/json");
  showToast("ดาวน์โหลดไฟล์สำรองข้อมูล (JSON) สำเร็จ", "success");
}

// Restore JSON
function handleImportJSON(e) {
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถนำเข้าไฟล์สำรองได้", "error");
    openAdminLoginModal();
    return;
  }
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const parsed = JSON.parse(evt.target.result);
      if (parsed && Array.isArray(parsed.cases)) {
        if (confirm(`พบข้อมูล ${parsed.cases.length} เคสในไฟล์ ต้องการกู้คืนและนำเข้าข้อมูลแทนที่ข้อมูลปัจจุบันใช่หรือไม่?`)) {
          cases = parsed.cases;
          saveToStorage();
          replaceAllCasesInCloud(cases);
          if (Array.isArray(parsed.departments) && parsed.departments.length > 0) {
            departments = parsed.departments;
            saveDepartments();
          }
          if (Array.isArray(parsed.periods) && parsed.periods.length > 0) {
            periods = parsed.periods;
            savePeriods();
          }
          renderPeriodDropdown();
          renderDepartmentDropdowns();
          renderAll();
          showToast(`นำเข้าข้อมูล ${cases.length} เคสเรียบร้อยแล้ว`, "success");
        }
      } else {
        showToast("รูปแบบไฟล์สำรองข้อมูลไม่ถูกต้อง", "error");
      }
    } catch (err) {
      showToast("เกิดข้อผิดพลาดในการอ่านไฟล์ JSON", "error");
    }
  };
  reader.readAsText(file);
}

// Reset / Load Sample Data
function loadSampleData() {
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถโหลดข้อมูลตัวอย่างได้", "error");
    openAdminLoginModal();
    return;
  }
  if (confirm("ต้องการโหลดชุดข้อมูลตัวอย่าง (12 เคส) ใช่หรือไม่?")) {
    cases = [...SAMPLE_CASES];
    saveToStorage();
    replaceAllCasesInCloud(cases);
    renderAll();
    showToast("โหลดข้อมูลตัวอย่างเรียบร้อยแล้ว", "success");
  }
}

function clearAllData() {
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถล้างข้อมูลได้", "error");
    openAdminLoginModal();
    return;
  }
  if (confirm("⚠️ คำเตือน: คุณต้องการล้างข้อมูลเคสทั้งหมดในระบบใช่หรือไม่?")) {
    cases = [];
    saveToStorage();
    replaceAllCasesInCloud([]);
    renderAll();
    showToast("ล้างข้อมูลทั้งหมดเรียบร้อยแล้ว", "info");
  }
}

// Helper: Download File
function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type: type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Toast Notification
function showToast(msg, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span> <span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

// Tab Switching
function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-content").forEach(c => {
    c.classList.toggle("active", c.id === tabId);
  });
  // Replay dashboard bar & chart animations when entering Dashboard Overview
  if (tabId === "tab-dashboard") {
    requestAnimationFrame(() => renderMasterTable());
  }
  // On mobile, collapse sidebar after choosing a menu item
  if (window.innerWidth <= 900) {
    document.body.classList.add("sidebar-collapsed");
  }
}

// Sidebar Toggle (Open / Close)
const SIDEBAR_STATE_KEY = "potential_donor_sidebar_collapsed_v1";

function initSidebar() {
  const saved = localStorage.getItem(SIDEBAR_STATE_KEY);
  if (saved === "true" || (saved === null && window.innerWidth <= 900)) {
    document.body.classList.add("sidebar-collapsed");
  }
}

function toggleSidebar() {
  const isCollapsed = document.body.classList.toggle("sidebar-collapsed");
  localStorage.setItem(SIDEBAR_STATE_KEY, isCollapsed ? "true" : "false");
}

// Global Filter change listener
function setupFilterListeners() {
  const selectDept = document.getElementById("filter-dept");
  const selectPeriod = document.getElementById("filter-period");
  const searchInput = document.getElementById("filter-search");

  renderDepartmentDropdowns();
  renderPeriodDropdown();

  if (selectDept) {
    selectDept.addEventListener("change", (e) => {
      currentFilterDept = e.target.value;
      renderAll();
    });
  }

  if (selectPeriod) {
    selectPeriod.addEventListener("change", (e) => {
      selectPeriodById(e.target.value);
    });
  }

  const selectMonth = document.getElementById("filter-month");
  renderMonthDropdown();
  if (selectMonth) {
    selectMonth.addEventListener("change", (e) => {
      selectMonthById(e.target.value);
    });
  }

  const formDateInput = document.getElementById("form-date");
  if (formDateInput) {
    formDateInput.addEventListener("change", () => {
      updateFormPeriodHint();
      if (!editingCaseId && formDateInput.value) {
        const dateStr = formDateInput.value.slice(0, 7).replace("-", "");
        let seq = cases.filter(c => c.id && c.id.startsWith(`CASE-${dateStr}-`)).length + 1;
        let newId = `CASE-${dateStr}-${String(seq).padStart(3, "0")}`;
        while (cases.some(c => c.id === newId)) {
          seq += 1;
          newId = `CASE-${dateStr}-${String(seq).padStart(3, "0")}`;
        }
        document.getElementById("form-id").value = newId;
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearch = e.target.value.trim();
      renderAll();
    });
  }

  // Setup tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Setup form submit
  const form = document.getElementById("case-form");
  if (form) {
    form.addEventListener("submit", handleCaseFormSubmit);
  }
}

// Theme Management Functions
function initTheme() {
  const savedMode = localStorage.getItem(THEME_MODE_KEY);
  if (savedMode && ["light", "dark", "auto"].includes(savedMode)) {
    currentMode = savedMode;
  }

  const savedPalette = localStorage.getItem(THEME_PALETTE_KEY);
  if (savedPalette && THEME_PALETTES[savedPalette]) {
    currentPalette = savedPalette;
  }

  applyTheme(false);

  // Listen to OS dark/light changes when in auto mode
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", () => {
      if (currentMode === "auto") {
        applyTheme(false);
        renderCharts(computeSummaryMatrix(getFilteredCases()).matrix, computeSummaryMatrix(getFilteredCases()).totals, getFilteredCases());
      }
    });
  }
}

function setThemeMode(mode) {
  if (!["light", "dark", "auto"].includes(mode)) return;
  currentMode = mode;
  localStorage.setItem(THEME_MODE_KEY, mode);
  applyTheme(true);

  const modeNames = {
    light: "สว่าง ☀️",
    dark: "มืด 🌙",
    auto: "อัตโนมัติ 💻"
  };
  showToast(`เปลี่ยนเป็นโหมด${modeNames[mode]}`, "info");
}

function setThemePalette(palette) {
  if (!THEME_PALETTES[palette]) return;
  currentPalette = palette;
  localStorage.setItem(THEME_PALETTE_KEY, palette);
  applyTheme(true);

  showToast(`เปลี่ยนเป็นธีม ${THEME_PALETTES[palette].label}`, "success");
}

function applyTheme(reRenderCharts = false) {
  // 1. Set palette attribute
  document.documentElement.setAttribute("data-palette", currentPalette);

  // 2. Determine effective theme mode (dark / light)
  let effective = currentMode;
  if (currentMode === "auto") {
    const isSystemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    effective = isSystemDark ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", effective);

  // 3. Update Header theme button UI
  const btnIcon = document.getElementById("theme-btn-icon");
  const btnName = document.getElementById("theme-btn-name");
  const btnDot = document.getElementById("theme-btn-dot");

  const paletteObj = THEME_PALETTES[currentPalette] || THEME_PALETTES.mint;

  if (btnIcon) {
    if (currentMode === "auto") {
      btnIcon.innerText = effective === "dark" ? "💻🌙" : "💻☀️";
    } else {
      btnIcon.innerText = currentMode === "dark" ? "🌙" : "☀️";
    }
  }

  if (btnName) {
    btnName.innerText = `ธีม: ${paletteObj.name}`;
  }

  if (btnDot) {
    btnDot.style.background = paletteObj.color;
  }

  // 4. Update active buttons in Theme modal & Settings tab
  document.querySelectorAll(".mode-card-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === currentMode);
  });

  document.querySelectorAll(".palette-swatch-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.palette === currentPalette);
  });

  // 5. Re-render charts with updated theme colors if requested
  if (reRenderCharts) {
    const filtered = getFilteredCases();
    const { matrix, totals } = computeSummaryMatrix(filtered);
    renderCharts(matrix, totals, filtered);
  }
}

function openThemeModal() {
  const modal = document.getElementById("theme-modal");
  if (modal) modal.classList.add("active");
}

function closeThemeModal() {
  const modal = document.getElementById("theme-modal");
  if (modal) modal.classList.remove("active");
}

// ==========================================
// Authentication & Role Management (Viewer vs Admin)
// ==========================================

function isAdminLoggedIn() {
  return sessionStorage.getItem(ADMIN_AUTH_SESSION_KEY) === "true" ||
         localStorage.getItem(ADMIN_AUTH_LOCAL_KEY) === "true";
}

function getAdminPassword() {
  return localStorage.getItem(ADMIN_PWD_STORAGE_KEY) || DEFAULT_ADMIN_PWD;
}

function initAuth() {
  updateAuthUI();
}

function updateAuthUI() {
  const loggedIn = isAdminLoggedIn();

  // Toggle body classes
  if (loggedIn) {
    document.body.classList.remove("mode-viewer");
    document.body.classList.add("mode-admin");
  } else {
    document.body.classList.remove("mode-admin");
    document.body.classList.add("mode-viewer");
  }

  // Update Header Role Badge
  const roleBadge = document.getElementById("role-badge");
  const roleIcon = document.getElementById("role-icon");
  const roleText = document.getElementById("role-text");
  if (roleBadge) {
    roleBadge.className = loggedIn ? "role-badge admin" : "role-badge viewer";
  }
  if (roleIcon) roleIcon.innerText = loggedIn ? "👑" : "👁️";
  if (roleText) roleText.innerText = loggedIn ? "โหมดแอดมิน (จัดการข้อมูล)" : "โหมดผู้ชม (ดูอย่างเดียว)";

  // Update Header Auth Button
  const authBtn = document.getElementById("auth-btn");
  const authBtnIcon = document.getElementById("auth-btn-icon");
  const authBtnText = document.getElementById("auth-btn-text");
  if (authBtn) {
    authBtn.className = loggedIn ? "auth-btn logout" : "auth-btn";
  }
  if (authBtnIcon) authBtnIcon.innerText = loggedIn ? "🚪" : "🔐";
  if (authBtnText) authBtnText.innerText = loggedIn ? "ออกจากระบบ" : "เข้าสู่ระบบแอดมิน";

  // Re-render case table to update action buttons (view-only vs edit/delete)
  renderCaseTable();
}

function handleAuthButtonClick() {
  if (isAdminLoggedIn()) {
    logoutAdmin();
  } else {
    openAdminLoginModal();
  }
}

function openAdminLoginModal() {
  const modal = document.getElementById("admin-login-modal");
  const pwdInput = document.getElementById("admin-password-input");
  const errorDiv = document.getElementById("admin-login-error");
  if (pwdInput) pwdInput.value = "";
  if (errorDiv) {
    errorDiv.style.display = "none";
    errorDiv.innerText = "";
  }
  if (modal) {
    modal.classList.add("active");
    setTimeout(() => {
      if (pwdInput) pwdInput.focus();
    }, 150);
  }
}

function closeAdminLoginModal() {
  const modal = document.getElementById("admin-login-modal");
  if (modal) modal.classList.remove("active");
}

function handleAdminLogin(e) {
  e.preventDefault();
  const pwdInput = document.getElementById("admin-password-input");
  const rememberCheckbox = document.getElementById("admin-remember-me");
  const errorDiv = document.getElementById("admin-login-error");
  const enteredPwd = (pwdInput ? pwdInput.value : "").trim();

  if (enteredPwd === getAdminPassword()) {
    if (rememberCheckbox && rememberCheckbox.checked) {
      localStorage.setItem(ADMIN_AUTH_LOCAL_KEY, "true");
      sessionStorage.removeItem(ADMIN_AUTH_SESSION_KEY);
    } else {
      sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, "true");
      localStorage.removeItem(ADMIN_AUTH_LOCAL_KEY);
    }

    closeAdminLoginModal();
    updateAuthUI();
    showToast("เข้าสู่ระบบแอดมินสำเร็จ! คุณสามารถลงข้อมูลและจัดการระบบได้แล้ว 👑", "success");
  } else {
    if (errorDiv) {
      errorDiv.innerText = "❌ รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง (ค่าเริ่มต้น: admin1234)";
      errorDiv.style.display = "block";
    }
    if (pwdInput) {
      pwdInput.select();
      pwdInput.focus();
    }
  }
}

function logoutAdmin() {
  if (confirm("ต้องการออกจากระบบแอดมิน และกลับสู่โหมดผู้ชม (ดูอย่างเดียว) ใช่หรือไม่?")) {
    sessionStorage.removeItem(ADMIN_AUTH_SESSION_KEY);
    localStorage.removeItem(ADMIN_AUTH_LOCAL_KEY);
    updateAuthUI();
    showToast("ออกจากระบบแล้ว ขณะนี้อยู่ในโหมดผู้ชม (ดูอย่างเดียว) 👁️", "info");
  }
}

function handleChangeAdminPassword(e) {
  e.preventDefault();
  if (!isAdminLoggedIn()) {
    openAdminLoginModal();
    return;
  }

  const curPwd = document.getElementById("pwd-current")?.value.trim();
  const newPwd = document.getElementById("pwd-new")?.value.trim();
  const confirmPwd = document.getElementById("pwd-confirm")?.value.trim();

  if (curPwd !== getAdminPassword()) {
    showToast("รหัสผ่านปัจจุบันไม่ถูกต้อง", "error");
    return;
  }

  if (!newPwd || newPwd.length < 4) {
    showToast("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร", "error");
    return;
  }

  if (newPwd !== confirmPwd) {
    showToast("รหัสผ่านใหม่และการยืนยันไม่ตรงกัน", "error");
    return;
  }

  localStorage.setItem(ADMIN_PWD_STORAGE_KEY, newPwd);
  syncSettingsToCloud();
  const form = document.getElementById("change-pwd-form");
  if (form) form.reset();
  showToast("เปลี่ยนรหัสผ่านแอดมินสำเร็จแล้ว! จดจำรหัสผ่านใหม่สำหรับเข้าสู่ระบบครั้งถัดไป", "success");
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === "password" ? "text" : "password";
}

// ==========================================
// Dynamic Periods & Departments Management
// ==========================================

function ensureDefaultFiscalYears() {
  let changed = false;
  DEFAULT_PERIODS.forEach(defP => {
    const exists = periods.some(
      p => p.id === defP.id || (p.startDate === defP.startDate && p.endDate === defP.endDate)
    );
    if (!exists) {
      periods.push({ ...defP });
      changed = true;
    }
  });
  return changed;
}

function updateFormPeriodHint() {
  const hintEl = document.getElementById("form-period-hint");
  const dateInput = document.getElementById("form-date");
  if (!hintEl || !dateInput) return;
  const matched = findPeriodForDate(dateInput.value);
  if (matched) {
    hintEl.innerText = `📁 บันทึกแยกใน: ${matched.label}`;
    hintEl.style.color = "var(--primary)";
  } else {
    hintEl.innerText = "📁 วันที่อยู่นอกช่วงปีงบประมาณที่กำหนด (จะแสดงในตัวเลือก 'ทั้งหมด')";
    hintEl.style.color = "var(--text-muted)";
  }
}

function initMetadata() {
  const savedDepts = localStorage.getItem(DEPTS_STORAGE_KEY);
  if (savedDepts) {
    try {
      const parsed = JSON.parse(savedDepts);
      departments = Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_DEPARTMENTS];
    } catch (e) {
      departments = [...DEFAULT_DEPARTMENTS];
    }
  } else {
    departments = [...DEFAULT_DEPARTMENTS];
    saveDepartments();
  }

  const savedPeriods = localStorage.getItem(PERIODS_STORAGE_KEY);
  if (savedPeriods) {
    try {
      const parsed = JSON.parse(savedPeriods);
      periods = Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_PERIODS.map(p => ({ ...p }));
    } catch (e) {
      periods = DEFAULT_PERIODS.map(p => ({ ...p }));
    }
  } else {
    periods = DEFAULT_PERIODS.map(p => ({ ...p }));
    savePeriods();
  }

  if (ensureDefaultFiscalYears()) {
    savePeriods();
  }

  // Default to current fiscal year (FY 2570)
  currentFilterPeriod = getDefaultActivePeriodId();
}

function saveDepartments() {
  localStorage.setItem(DEPTS_STORAGE_KEY, JSON.stringify(departments));
  syncSettingsToCloud();
}

function savePeriods() {
  localStorage.setItem(PERIODS_STORAGE_KEY, JSON.stringify(periods));
  syncSettingsToCloud();
}

function renderDepartmentDropdowns() {
  const selectDept = document.getElementById("filter-dept");
  if (selectDept) {
    const prevVal = currentFilterDept;
    selectDept.innerHTML = `<option value="all">-- ทุกหน่วยงาน (${departments.length} หน่วยงาน) --</option>`;
    departments.forEach(dept => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.innerText = dept;
      selectDept.appendChild(opt);
    });
    if (prevVal === "all" || departments.some(d => cleanDept(d) === cleanDept(prevVal))) {
      selectDept.value = prevVal;
    } else {
      currentFilterDept = "all";
      selectDept.value = "all";
    }
  }

  const formDept = document.getElementById("form-dept");
  if (formDept) {
    const prevFormVal = formDept.value;
    formDept.innerHTML = "";
    departments.forEach(dept => {
      const opt = document.createElement("option");
      opt.value = dept;
      opt.innerText = dept;
      formDept.appendChild(opt);
    });
    if (prevFormVal && departments.includes(prevFormVal)) {
      formDept.value = prevFormVal;
    }
  }

  const settingsCount = document.getElementById("settings-dept-count");
  if (settingsCount) settingsCount.innerText = departments.length;
}

function selectPeriodById(periodId) {
  currentFilterPeriod = periodId;
  currentFilterMonth = "all";
  const selectPeriod = document.getElementById("filter-period");
  if (selectPeriod) selectPeriod.value = periodId;
  document.querySelectorAll(".period-pill-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.periodId === periodId);
  });
  renderMonthDropdown();
  updatePeriodLabels();
  renderAll();
}

function selectMonthById(ym) {
  currentFilterMonth = ym || "all";
  const selectMonth = document.getElementById("filter-month");
  if (selectMonth) selectMonth.value = currentFilterMonth;
  updatePeriodLabels();
  renderAll();
}

function renderMonthDropdown() {
  const selectMonth = document.getElementById("filter-month");
  if (!selectMonth) return;

  const periodCases = getFilteredCases(true);
  const monthKeys = getPeriodMonthKeys(periodCases);

  selectMonth.innerHTML = `<option value="all">-- ทุกเดือน (${monthKeys.length} เดือน) --</option>`;
  monthKeys.forEach(ym => {
    const opt = document.createElement("option");
    opt.value = ym;
    opt.innerText = formatThaiMonth(ym);
    selectMonth.appendChild(opt);
  });

  if (currentFilterMonth === "all" || monthKeys.includes(currentFilterMonth)) {
    selectMonth.value = currentFilterMonth;
  } else {
    currentFilterMonth = "all";
    selectMonth.value = "all";
  }
}

function renderPeriodDropdown() {
  const selectPeriod = document.getElementById("filter-period");
  if (selectPeriod) {
    selectPeriod.innerHTML = `<option value="all">ข้อมูลทั้งหมดในระบบ</option>`;
    periods.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.innerText = p.label;
      selectPeriod.appendChild(opt);
    });

    if (currentFilterPeriod === "all" || periods.some(p => p.id === currentFilterPeriod)) {
      selectPeriod.value = currentFilterPeriod;
    } else {
      currentFilterPeriod = "all";
      selectPeriod.value = "all";
    }
  } else if (currentFilterPeriod !== "all" && !periods.some(p => p.id === currentFilterPeriod)) {
    currentFilterPeriod = "all";
  }

  const quickContainer = document.getElementById("period-quick-buttons");
  if (quickContainer) {
    quickContainer.innerHTML = "";
    periods.forEach(p => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `period-pill-btn${currentFilterPeriod === p.id ? " active" : ""}`;
      btn.dataset.periodId = p.id;
      const yearMatch = p.label.match(/25(\d{2})/);
      btn.innerText = yearMatch ? `ปี ${yearMatch[1]}` : (p.shortLabel || p.label);
      btn.title = p.label;
      btn.onclick = () => selectPeriodById(p.id);
      quickContainer.appendChild(btn);
    });

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `period-pill-btn${currentFilterPeriod === "all" ? " active" : ""}`;
    allBtn.dataset.periodId = "all";
    allBtn.innerText = "ทั้งหมด";
    allBtn.title = "ข้อมูลทั้งหมดในระบบ";
    allBtn.onclick = () => selectPeriodById("all");
    quickContainer.appendChild(allBtn);
  }

  updatePeriodLabels();
  renderMonthDropdown();
}

function updatePeriodLabels() {
  const activePeriod = periods.find(p => p.id === currentFilterPeriod);
  const periodTitle = activePeriod ? activePeriod.label : "ข้อมูลทั้งหมดในระบบ";
  const periodShort = activePeriod ? activePeriod.shortLabel : "ทั้งหมด";
  const monthSuffix = currentFilterMonth !== "all" ? ` • เดือน ${formatThaiMonth(currentFilterMonth)}` : "";

  const masterTitleEl = document.getElementById("master-table-period-title");
  if (masterTitleEl) masterTitleEl.innerText = periodTitle + monthSuffix;

  const monthlyTitleEl = document.getElementById("monthly-table-period-title");
  if (monthlyTitleEl) monthlyTitleEl.innerText = periodTitle;

  const masterCellEl = document.getElementById("master-table-period-cell");
  if (masterCellEl) masterCellEl.innerHTML = `${currentFilterMonth !== "all" ? formatThaiMonth(currentFilterMonth) : periodShort}<br>หน่วยงาน`;

  const printSubEl = document.getElementById("print-period-subtitle");
  if (printSubEl) printSubEl.innerText = `ศูนย์รับบริจาคอวัยวะและดวงตา | ${periodTitle}${monthSuffix}`;
}

// --- Manage Periods Modal ---
function openManagePeriodsModal() {
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถจัดการช่วงเวลาได้", "info");
    openAdminLoginModal();
    return;
  }
  renderPeriodsList();
  const form = document.getElementById("add-period-form");
  if (form) form.reset();
  const modal = document.getElementById("manage-periods-modal");
  if (modal) modal.classList.add("active");
}

function closeManagePeriodsModal() {
  const modal = document.getElementById("manage-periods-modal");
  if (modal) modal.classList.remove("active");
}

function fillNextFiscalYear() {
  // Determine next fiscal year based on latest period endDate (defaulting to FY 2570 if latest is FY 2569)
  let nextStartYearAD = 2026;
  if (periods.length > 0) {
    const latestEnd = periods
      .map(p => p.endDate)
      .filter(Boolean)
      .sort()
      .pop();
    if (latestEnd) {
      nextStartYearAD = parseInt(latestEnd.slice(0, 4), 10);
    }
  }
  const nextEndYearAD = nextStartYearAD + 1;
  const thaiFiscalYear = nextEndYearAD + 543; // e.g., 2027 + 543 = 2570
  const startThaiShort = String((nextStartYearAD + 543) % 100).padStart(2, "0"); // 69
  const endThaiShort = String(thaiFiscalYear % 100).padStart(2, "0"); // 70

  document.getElementById("period-label").value = `ปีงบประมาณ ${thaiFiscalYear} (ต.ค. ${startThaiShort} - ก.ย. ${endThaiShort})`;
  document.getElementById("period-short").value = `ตค${startThaiShort}-กย${endThaiShort}`;
  document.getElementById("period-start").value = `${nextStartYearAD}-10-01`;
  document.getElementById("period-end").value = `${nextEndYearAD}-09-30`;
}

function renderPeriodsList() {
  const container = document.getElementById("periods-list-container");
  if (!container) return;
  container.innerHTML = "";

  if (periods.length === 0) {
    container.innerHTML = `<div style="color: var(--text-muted); text-align:center; padding: 12px;">ยังไม่มีช่วงเวลาที่กำหนด</div>`;
    return;
  }

  periods.forEach(p => {
    const item = document.createElement("div");
    item.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:8px; gap:10px;";
    item.innerHTML = `
      <div>
        <div style="font-weight:700; color:var(--text-main);">${p.label}</div>
        <div style="font-size:0.78rem; color:var(--text-muted);">หัวตาราง: <strong>${p.shortLabel}</strong> | ช่วงวันที่: ${p.startDate} ถึง ${p.endDate}</div>
      </div>
      <button type="button" class="btn btn-danger btn-sm" onclick="deletePeriod('${p.id}')" title="ลบช่วงเวลานี้">🗑️</button>
    `;
    container.appendChild(item);
  });
}

function handleAddPeriod(e) {
  e.preventDefault();
  if (!isAdminLoggedIn()) {
    openAdminLoginModal();
    return;
  }
  const label = document.getElementById("period-label").value.trim();
  const shortLabelInput = document.getElementById("period-short").value.trim();
  const startDate = document.getElementById("period-start").value;
  const endDate = document.getElementById("period-end").value;

  if (!label || !startDate || !endDate) return;
  if (startDate > endDate) {
    showToast("วันที่เริ่มต้นต้องไม่มากกว่าวันที่สิ้นสุด", "error");
    return;
  }

  const id = "period_" + Date.now();
  const shortLabel = shortLabelInput || label.slice(0, 14);
  periods.push({ id, label, shortLabel, startDate, endDate });
  savePeriods();

  currentFilterPeriod = id;
  renderPeriodDropdown();
  renderPeriodsList();
  renderAll();
  document.getElementById("add-period-form").reset();
  showToast(`เพิ่มช่วงเวลา "${label}" เรียบร้อยแล้ว`, "success");
}

function deletePeriod(id) {
  if (!isAdminLoggedIn()) {
    openAdminLoginModal();
    return;
  }
  const target = periods.find(p => p.id === id);
  if (!target) return;
  if (!confirm(`ต้องการลบช่วงเวลา "${target.label}" ใช่หรือไม่? (ข้อมูลเคสจะไม่ถูกลบ)`)) return;

  periods = periods.filter(p => p.id !== id);
  savePeriods();
  if (currentFilterPeriod === id) {
    currentFilterPeriod = "all";
  }
  renderPeriodDropdown();
  renderPeriodsList();
  renderAll();
  showToast(`ลบช่วงเวลา "${target.label}" แล้ว`, "info");
}

// --- Manage Departments Modal ---
function openManageDeptsModal() {
  if (!isAdminLoggedIn()) {
    showToast("เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถจัดการหน่วยงานได้", "info");
    openAdminLoginModal();
    return;
  }
  renderDeptsList();
  const input = document.getElementById("new-dept-name");
  if (input) input.value = "";
  const modal = document.getElementById("manage-depts-modal");
  if (modal) modal.classList.add("active");
}

function closeManageDeptsModal() {
  const modal = document.getElementById("manage-depts-modal");
  if (modal) modal.classList.remove("active");
}

function renderDeptsList() {
  const container = document.getElementById("depts-list-container");
  const countEl = document.getElementById("modal-dept-count");
  if (countEl) countEl.innerText = departments.length;
  if (!container) return;

  container.innerHTML = "";
  departments.forEach((dept, idx) => {
    const chip = document.createElement("div");
    chip.style.cssText = "display:inline-flex; align-items:center; gap:6px; padding:6px 10px; background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:9999px; font-size:0.85rem; font-weight:600; color:var(--text-main);";
    chip.innerHTML = `
      <span>${dept}</span>
      <button type="button" onclick="deleteDepartment(${idx})" style="background:none; border:none; color:var(--danger); cursor:pointer; font-weight:700; font-size:0.95rem; line-height:1;" title="ลบหน่วยงานนี้">&times;</button>
    `;
    container.appendChild(chip);
  });
}

function handleAddDepartment(e) {
  e.preventDefault();
  if (!isAdminLoggedIn()) {
    openAdminLoginModal();
    return;
  }
  const input = document.getElementById("new-dept-name");
  const newName = (input ? input.value : "").trim();
  if (!newName) return;

  if (departments.some(d => cleanDept(d).toLowerCase() === newName.toLowerCase())) {
    showToast(`หน่วยงาน "${newName}" มีอยู่ในระบบแล้ว`, "error");
    return;
  }

  departments.push(newName);
  saveDepartments();
  renderDepartmentDropdowns();
  renderDeptsList();
  renderAll();
  if (input) input.value = "";
  showToast(`เพิ่มหน่วยงาน "${newName}" เรียบร้อยแล้ว`, "success");
}

function deleteDepartment(index) {
  if (!isAdminLoggedIn()) {
    openAdminLoginModal();
    return;
  }
  const deptName = departments[index];
  if (!deptName) return;

  const hasCases = cases.some(c => cleanDept(c.dept) === cleanDept(deptName));
  const msg = hasCases
    ? `หน่วยงาน "${deptName}" มีข้อมูลเคสบันทึกอยู่ ต้องการลบออกจากรายชื่อหน่วยงานใช่หรือไม่? (ข้อมูลเคสเดิมจะยังคงอยู่)`
    : `ต้องการลบหน่วยงาน "${deptName}" ใช่หรือไม่?`;

  if (!confirm(msg)) return;

  departments.splice(index, 1);
  saveDepartments();
  renderDepartmentDropdowns();
  renderDeptsList();
  renderAll();
  showToast(`ลบหน่วยงาน "${deptName}" แล้ว`, "info");
}

// Render everything
function renderAll() {
  renderMonthDropdown();
  renderMasterTable();
  renderMonthlyTable();
  renderCaseTable();
}

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  initSidebar();
  initAuth();
  initTheme();
  initMetadata();
  initStorage();
  setupFilterListeners();
  renderAll();
  initFirebase();
});
