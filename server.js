const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
// استخدام CORS للسماح لـ FlutterFlow بالاتصال
app.use(cors());
// استخدام express.json لتحليل الطلبات الواردة بصيغة JSON
app.use(express.json());

// -----------------------------------------------------
// إعداد اتصال قاعدة البيانات (تأكد من صحة البيانات)
// -----------------------------------------------------
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "ORA051@or", // تأكد من كلمة المرور
  database: "post_discharge_follow_up_plan"
});

// اختبار الاتصال عند بداية التشغيل
db.connect(err => {
    if (err) {
        console.error('Error connecting to MySQL:', err.stack);
        return;
    }
    console.log('Connected to MySQL Database as id ' + db.threadId);
});

// -----------------------------------------------------
// المسارات الأساسية (Routes)
// -----------------------------------------------------

// مسار التحقق من عمل الـ Backend
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// ------------------- Patient Routes -------------------

// جلب جميع المرضى
app.get("/patients", (req, res) => {
  db.query("SELECT * FROM Patient", (err, rows) => {
    // إضافة معالجة الأخطاء
    if (err) {
        console.error("SQL Error fetching patients:", err.message);
        return res.status(500).json({ success: false, message: "Database error", error: err.message });
    }
    res.json(rows);
  });
});

// إضافة مريض جديد (POST)
app.post("/patients", (req, res) => {
  const { PUser_ID, first_name, last_name, date_of_dirth, gender, phone_number } = req.body;

  // تحديد الأعمدة بشكل صريح لتجنب أخطاء الترتيب
  const sql = `INSERT INTO Patient (PUser_ID, first_name, last_name, date_of_dirth, gender, phone_number) 
               VALUES (?, ?, ?, ?, ?, ?)`;

  db.query(
    sql,
    [PUser_ID, first_name, last_name, date_of_dirth, gender, phone_number],
    (err, result) => {
        if (err) {
            console.error("SQL Error adding patient:", err.message);
            return res.status(500).json({ success: false, message: "Failed to add patient", error: err.message });
        }
        // إرسال استجابة نجاح واضحة
        res.status(201).json({ success: true, message: "Patient added successfully", id: PUser_ID });
    }
  );
});

// ------------------- Doctor Routes -------------------

// جلب جميع الأطباء
app.get("/doctors", (req, res) => {
  db.query("SELECT * FROM Doctor", (err, rows) => {
    if (err) {
        console.error("SQL Error fetching doctors:", err.message);
        return res.status(500).json({ success: false, message: "Database error", error: err.message });
    }
    res.json(rows);
  });
});

// ------------------- Items Example (إذا كان مطلوباً) -------------------

// مثال API لجلب العناصر
app.get("/items", (req, res) => {
  db.query("SELECT * FROM items", (err, rows) => {
    if (err) {
        console.error("SQL Error fetching items:", err.message);
        return res.status(500).json({ success: false, message: "Database error", error: err.message });
    }
    res.json(rows);
  });
});

// ------------------- Related Data Routes (باستخدام PUser_ID) -------------------

// جلب الأدوية لمريض معين
app.get("/medicines/:PUser_ID", (req, res) => {
  const { PUser_ID } = req.params;
  db.query(
    "SELECT * FROM Medicine WHERE PUser_ID = ?",
    [PUser_ID],
    (err, rows) => {
        if (err) {
            console.error(`SQL Error fetching medicines for ID ${PUser_ID}:`, err.message);
            return res.status(500).json({ success: false, message: "Database error", error: err.message });
        }
        res.json(rows);
    }
  );
});

// جلب التمارين لمريض معين
app.get("/exercises/:PUser_ID", (req, res) => {
  const { PUser_ID } = req.params;
  db.query(
    "SELECT * FROM Exercise WHERE PUser_ID = ?",
    [PUser_ID],
    (err, rows) => {
        if (err) {
            console.error(`SQL Error fetching exercises for ID ${PUser_ID}:`, err.message);
            return res.status(500).json({ success: false, message: "Database error", error: err.message });
        }
        res.json(rows);
    }
  );
});

// جلب الإشعارات لمريض معين
app.get("/notifications/:PUser_ID", (req, res) => {
  const { PUser_ID } = req.params;
  db.query(
    "SELECT * FROM Notfication WHERE PUser_ID = ?",
    [PUser_ID],
    (err, rows) => {
        if (err) {
            console.error(`SQL Error fetching notifications for ID ${PUser_ID}:`, err.message);
            return res.status(500).json({ success: false, message: "Database error", error: err.message });
        }
        res.json(rows);
    }
  );
});


// -----------------------------------------------------
// تشغيل الخادم (Server Initialization)
// -----------------------------------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
