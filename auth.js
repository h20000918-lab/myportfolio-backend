const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");

const SECRET = "secret-key"; // 必要なら .env に移動OK

// ====== ログイン ======
exports.login = (req, res) => {
  const { username, password } = req.body;

  console.log("---- LOGIN ATTEMPT ----");
  console.log("username:", username);
  console.log("password:", password);

  db.get("SELECT * FROM admin WHERE username=?", [username], async (err, user) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json({ error: "DB error" });
    }

    if (!user) {
      console.log("USER NOT FOUND");
      return res.status(400).json({ error: "User not found" });
    }

    console.log("DB USER:", user);

    // パスワード比較
    const ok = await bcrypt.compare(password, user.password);

    if (!ok) {
      console.log("PASSWORD INCORRECT");
      return res.status(400).json({ error: "Password incorrect" });
    }

    console.log("LOGIN SUCCESS!");

    const token = jwt.sign({ id: user.id, role: "admin" }, SECRET, {
      expiresIn: "7d",
    });

    return res.json({ token, role: "admin" });
  });
};

// ====== 認証ミドルウェア ======
exports.authMiddleware = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "No token" });

  const token = auth.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    console.log("TOKEN VERIFY ERROR:", e);
    return res.status(401).json({ error: "Invalid token" });
  }
};
