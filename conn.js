var mysql = require("mysql");
var util = require("util");

//Create connection
var conn = mysql.createConnection({
    host: "localhost",
    user:"root",
    password:"",
    database:"news_agency"
    });

    var exe = util.promisify(conn.query).bind(conn);

    module.exports = exe;
