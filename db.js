const sqlite3=require('sqlite3').verbose();
const db=new sqlite3.Database('./stocks.db');
db.serialize(()=>{
 db.run(`CREATE TABLE IF NOT EXISTS stocks(
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   code TEXT,name TEXT,buy_price REAL,shares REAL,buy_amount REAL,
   current_price REAL,dividend_yield REAL,updated_at DATETIME)`);

 db.run(`CREATE TABLE IF NOT EXISTS admin(
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   username TEXT,password TEXT)`);

 db.get("SELECT * FROM admin",[],(e,r)=>{
   if(!r){
     const bcrypt=require('bcrypt');
     bcrypt.hash("admin123",10,(err,hash)=>{
       db.run("INSERT INTO admin(username,password) VALUES(?,?)",["admin",hash]);
     });
   }
 });
});
module.exports=db;
