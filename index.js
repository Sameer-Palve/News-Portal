var express = require("express");
var bodyparser = require("body-parser");
var upload = require("express-fileupload");
var session = require("express-session");
var cors = require ("cors");

var admin_route = require("./routes/admin_route")
var manager_route = require("./routes/manager_route");
var user_route = require("./routes/user_route");

var app = express();

app.use(bodyparser.urlencoded({extended:true}));
app.use(upload());
app.use(cors());
app.use(session({
    secret:"secret",
    resave:true,
    saveUninitialized:true
}));
app.use(express.static("public/"));//for public folder access

app.use("/admin",admin_route);
app.use("/manager",manager_route);
app.use("/",user_route);


app.listen(1000,()=>{
    console.log("server is running on port 1000");
}); 

//npm i express
//npm init
//npm i ejs
//npm i mysql
//npm i express-fileupload
//npm i express-session
//npm i cors
