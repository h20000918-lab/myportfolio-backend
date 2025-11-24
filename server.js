const express=require('express');
const cors=require('cors');
const db=require('./db');
const getYahoo=require('./scraper');
const cron=require('node-cron');
const {login,authMiddleware}=require('./auth');

const app=express();
//app.use(cors({
 // origin: 'http://localhost:3000',   // フロントのURL
//}));
app.use(cors());

app.use(express.json());

app.post('/login',login);
app.get('/stocks',(req,res)=>{db.all("SELECT * FROM stocks",[],(e,r)=>res.json(r));});
app.post('/stocks',authMiddleware,(req,res)=>{
 const {code,name,buy_price,shares,buy_amount}=req.body;
 db.run("INSERT INTO stocks (code,name,buy_price,shares,buy_amount,current_price,dividend_yield,updated_at) VALUES (?,?,?,?,?,0,0,datetime('now'))",
 [code,name,buy_price,shares,buy_amount],()=>res.json({status:'ok'}));
});

// ===== 銘柄削除API =====
app.delete("/stocks/:id", authMiddleware, (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM stocks WHERE id=?", [id], function () {
    res.json({ status: "deleted", id: id });
  });
});

cron.schedule("*/1 * * * *",()=>{
 db.all("SELECT id,code FROM stocks",async(e,rows)=>{
   for(const s of rows){
     const d=await getYahoo(s.code);
db.run(
  "UPDATE stocks SET current_price=?, dividend_yield=?, per=?, pbr=?, updated_at=datetime('now') WHERE id=?",
  [d.current_price, d.dividend_yield, d.per, d.pbr, s.id]
);

   }
 });
});
//app.listen(3001,()=>console.log("Backend running on 3001"));
//app.listen(3001, "0.0.0.0", () => console.log("Backend running on 3001"));
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



