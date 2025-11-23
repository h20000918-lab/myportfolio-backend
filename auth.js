const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");

const SECRET = "secret-key"; // 必要なら .env に移動OK

// ====== ログイン ======
exports.login = (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM admin WHERE username=?", [username], async (err, user) => {
    if (err) return res.status(500).json({ error: "DB error" });

    // 管理者が見つかった場合
    if (user) {
      const ok = await bcrypt.compare(password, user.password);

      if (!ok) return res.status(400).json({ error: "Password incorrect" });

      const token = jwt.sign({ id: user.id, role: "admin" }, SECRET, {
        expiresIn: "7d",
      });

      return res.json({ token, role: "admin" });
    }

    // 一般ユーザーとして扱う（パスワード固定 or 何でもOK）
    // 今回は「管理者以外は全部一般ユーザーとしてログイン成功」にします

    const token = jwt.sign({ role: "user" }, SECRET, {
      expiresIn: "7d",
    });

    return res.json({ token, role: "user" });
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
    return res.status(401).json({ error: "Invalid token" });
  }
};
