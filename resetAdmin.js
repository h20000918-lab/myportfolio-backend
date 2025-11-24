const bcrypt = require("bcrypt");
const db = require("./db");

(async () => {
  const newPass = await bcrypt.hash("P@ssw0rd123!", 10);

  db.run(
    "UPDATE admin SET password=? WHERE id=1",
    [newPass],
    (err) => {
      if (err) console.log("エラー:", err);
      else console.log("管理者パスワード更新完了！");
      process.exit();
    }
  );
})();
