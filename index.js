const { faker } = require('@faker-js/faker');//require faker to generate fake data
// Get the client by requiring mysql for connect node to db
const mysql = require('mysql2');
const express = require('express');
const app = express();
let port = 8080;
const {v4: uuidv4 } = require("uuid");//for id
const methodOverride = require("method-override");//to acess other rquest like patch,put,delete
app.use(methodOverride("_method"));//to use method overrride

const path = require("path");//to use views and public folder
app.set("view engine","ejs"); 
app.set("views",path.join(__dirname,"views"));//set to access views folder to acces from any where
app.use(express.static(path.join(__dirname,"public")));//set to access public folder to acces from any where

app.use(express.urlencoded({extended:true }));//to parse every data when we use post request
app.use(express.json());






// Create the connection to database
const connection = mysql.createConnection({
  host: 'localhost',//same
  user: 'root',//nochange
  database: 'delta_app',//database name from mysql workbench
  password: '12345678'//password of mysql
});

////////////////////faker as array 

// let getuser = ()=> {
//   return [
//     faker.string.uuid(),
//     faker.internet.username(),
//     faker.internet.email(),
//     faker.internet.password(),
   
//   ];
// }

//to use database insert table as we already table created using sql.schema;
// let q ="INSERT INTO USER (id,username,email,password) VALUES ?";
// let data = [];
// for(let i = 1;i<=100;i++)
// {
//   data.push(getuser());
// }

// try{
//     // connection.query("SHOW TABLES",(err,results)=>{
//     connection.query(q,[data],(err,results)=>{
//     if(err) throw err;
//     console.log(results); // results contains rows returned by server
//     // console.log(results.length); 
//     // console.log(results[0]);
//     // console.log(results[1]);  
//   });
// }catch(err)
// {
//     console.log(err);
// }

// connection.end();//to close connection


//to gentrate fake data; for first time
// let getuser = ()=> {
//   return {
//     Id: faker.string.uuid(),
//     username: faker.internet.username(),
//     email: faker.internet.email(),
//     password: faker.internet.password(),
   
//   };
// }



// console.log(getuser());

app.get("/",(req,res)=>
{
  let q = `SELECT count(*) FROM user`;
  try{
    connection.query(q,(err,results)=>{
    if(err) throw err;
    let count = results[0]["count(*)"];//isks use kiya gya h number ko acess krne ke liye qunki results ek aray h to use 0 index pr jo data uska jo v key value h usko acess krna h
    res.render("home.ejs",{count});
    
  });
}catch(err)
{
  console.log(err);
   res.send("something is error");
}
//  connection.end();//to close connection
});

app.get("/user",(req,res)=>
{
  let q = `SELECT * FROM user`;
  try{
    connection.query(q,(err,results)=>{
    if(err) throw err;
    let data = results;//isks use kiya gya h number ko acess krne ke liye qunki results ek aray h to use 0 index pr jo data uska jo v key value h usko acess krna h
    res.render("showusers.ejs",{data});
  });
}catch(err)
{
  console.log(err);
   res.send("something is error");
}
//  connection.end();//to close connection
});

//edit user name
app.get("/user/:id/edit",(req,res)=>
{
  let { id } = req.params;
  let q = `select * from user where id = '${id}'`;
  try{
    connection.query(q,(err,results)=>{
    if(err) throw err;
    let data = results[0];//isks use kiya gya h number ko acess krne ke liye qunki results ek aray h to use 0 index pr jo data uska jo v key value h usko acess krna h
    res.render("edit.ejs",{data});
  });
}catch(err)
{
  console.log(err);
   res.send("something is error");
}
 
});

//update route
app.patch("/user/:id",(req,res)=>
{
  let { id } = req.params;
  let{ username: newuser, password: formpass } = req.body;
   let q = `select * from user where id = '${id}'`;
  try{
    connection.query(q,(err,results)=>{
    if(err) throw err;
    let data = results[0];//isks use kiya gya h number ko acess krne ke liye qunki results ek aray h to use 0 index pr jo data uska jo v key value h usko acess krna h
    if(formpass != data.password)
    {
      res.send("password was incorrect");
    }
    else
    {
      let q2 = `update user set username = '${newuser}' where id = '${id}'`;
     
      try{
         connection.query(q2,(err,results)=>{
          if(err) throw err;
          res.send(`
            <script>
              alert("Data change successful!");
              window.location.href = "/";
            </script>
          `);
          });
        }catch(err)
          {
            res.send("error occured");
          }
    }
   
  });
}catch(err)
{
  console.log(err);
   res.send("something is error");
}
 
});

//to add open new form
app.get("/user/new",(req,res)=>
{
  res.render("new.ejs");
});

//to add
app.post("/user",(req,res)=>
{
  let id = uuidv4();
  let{username:user,email: email,password: pass} = req.body;

  let q = `insert into user values (?,?,?,?)`;
  let data = [id,user,email,pass];
   try{
         connection.query(q,data,(err,results)=>{
          if(err) throw err;
         res.send(`
            <script>
              alert("Data add successful!");
              window.location.href = "/";
            </script>
          `);
          });
        }catch(err)
          {
            res.send("error occured");
          }

});

// to delete check authentication

app.get("/user/:id/delete",(req,res)=>
{
   let { id } = req.params;
  let q = `select * from user where id = '${id}'`;
  try{
    connection.query(q,(err,results)=>{
    if(err) throw err;
    let user = results[0];//isks use kiya gya h number ko acess krne ke liye qunki results ek aray h to use 0 index pr jo data uska jo v key value h usko acess krna h
    res.render("delete.ejs",{user});
  });
}catch(err)
{
  console.log(err);
   res.send("something is error");
}
});

//delete

app.delete("/user/:id",(req,res)=>
{
  let {id} = req.params;
  let{email:email,password:pass} = req.body;
  let q = `select * from user where id = '${id}'`;
   try{
         connection.query(q,(err,results)=>{
          if(err) throw err;
         let user = results[0];
         if(email!=user.email || pass!=user.password)
         {
          res.send("can not delete your data");
         }
         else{
          let q2 = `delete from user where id = '${id}'`;
          try{
         connection.query(q2,(err,results)=>{
          if(err) throw err;
        // res.redirect("/");
         res.send(`
            <script>
              alert("Data delete successful!");
              window.location.href = "/";
            </script>
          `);
          });
        }catch(err)
          {
            res.send("error occured");
          }
         }
          });
        }catch(err)
          {
            res.send("error occured");
          }
});


app.listen(port,()=>
{
  console.log(`listening on port : ${port}`);
});