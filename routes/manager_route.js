var express = require("express");
var router = express.Router();
var exe= require("./../conn");

function checklogin(req,res,next){
    req.session.manager_id=3;
    if(req.session.manager_id==undefined){
        res.redirect('/manager_login')
    }else{
        next();
    }
}
router.get("/",checklogin,async function(req,res){
    const second = 1 * 1000;
    const minute = 60 * second;
    const hour = 60 * minute;
    const day = 24 * hour;
    var date_year=new Date().toLocaleString()
    console.log(date_year)
    const current_time = new Date().getTime();
    const arr = [];
    for (let i = 0; i < 30; i++) {  // Loop through the last 30 days
        const data5 = new Date(current_time - day * i).toISOString().slice(0, 10);
        const expenseQuery = `select sum(expense_amount) as ttl from driving_expense where DATE(expense_date)='${data5}'`;
        const expenseResult = await exe(expenseQuery);
        const expense = expenseResult[0].ttl || 0;  // Set to 0 if null
        arr.push({
            "date": data5,
            "expense": expense
        });
    }
    // console.log(arr);

    const today = new Date().toISOString().slice(0, 10);
    const total_driver = await exe(`select count(*) as total_driver from driver_reg_info`);
    const today_expense = await exe(`select sum(expense_amount) as today_expense from driving_expense where DATE(expense_date)='${today}'`);
    const total_expense = await exe(`select sum(expense_amount) as total_expense from driving_expense`);
    const page_view = await exe(`select page_view from page_view`);
    const newspaper = await exe(`select count(*) as newspaper from newspaper`);



    const monthly_expenses = [];
    for (let month = 1; month <= 12; month++) {
        const monthString = month.toString().padStart(2, '0'); 
        const monthlyExpenseQuery = `SELECT SUM(expense_amount) AS monthly_total FROM driving_expense WHERE DATE_FORMAT(expense_date, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-${monthString}')`;
        const monthlyExpenseResult = await exe(monthlyExpenseQuery);
        const monthlyExpense = monthlyExpenseResult[0].monthly_total || 0; 
        monthly_expenses.push(monthlyExpense);
    }
    console.log(monthly_expenses)
    const obj = {
        "total_driver": total_driver,
        "today_expense": today_expense,
        "total_expense": total_expense,
        "page_view": page_view,
        "newspaper": newspaper,
        "month_expenses": arr,
        "monthly_expenses": monthly_expenses
    };

    console.log(obj);
    res.render("manager/manager.ejs",obj);
});
router.get("/add_newspaper", async function(req,res){
    var newspaper_list = await exe(`SELECT * FROM newspaper`);
    var obj ={"newspaper_list" : newspaper_list}
    res.render("manager/add_newspaper.ejs",obj);
});

router.post("/save_newspaper",async function(req,res){
    // `CREATE TABLE newspaper (newspaper_id INT PRIMARY KEY AUTO_INCREMENT,newspaper_name TEXT ,newspaper_count INT, newspaper_edition TEXT,newspaper_publisher TEXT)`
    var d = req.body;
    var sql = `INSERT INTO newspaper (newspaper_name  ,newspaper_count ,newspaper_sell, newspaper_edition ,newspaper_publisher ) VALUES ('${d.newspaper_name}','${d.newspaper_count}','${d.newspaper_count}','${d.newspaper_edition}','${d.newspaper_publisher}')`;
    var data = await exe(sql);
    res.redirect("/manager/add_newspaper");

});

router.get("/edit_newspaper/:id", async function(req,res){
    var newspaper_info = await exe(`SELECT * FROM newspaper WHERE newspaper_id = '${req.params.id}'`);
    var data = {"newspaper_info":newspaper_info}
    res.render("manager/edit_newspaper.ejs",data);
});

router.post("/update_newspaper",async function(req,res){
    
    var d = req.body;
    var sql = `UPDATE newspaper SET newspaper_name ='${d.newspaper_name}',newspaper_count='${d.newspaper_count}',newspaper_sell='${d.newspaper_count}', newspaper_edition='${d.newspaper_edition}',newspaper_publisher ='${d.newspaper_publisher}'`;
    var data = await exe(sql);
    res.redirect("/manager/add_newspaper");
});

router.get("/delete_newspaper/:id",async function(req,res){
    var sql = `DELETE FROM newspaper WHERE newspaper_id = '${req.params.id}'`;
    var data = await exe(sql);
    res.redirect("/manager/add_newspaper");
});

router.get('/add_driver',async(req,res)=>{
    var obj={"drivers":await exe(`select * from driver_reg_info`)}
    res.render('manager/add_driver.ejs',obj)
})
router.post('/add_driver',async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into driver_reg_info(driver_name,driver_mobile,driver_email,driver_bikeNo,driver_password)values('${d.driver_name}','${d.driver_mobile}','${d.driver_email}','${d.driver_bikeNo}','${d.driver_mobile}')`)
    res.redirect('/manager/add_driver')
})
router.get('/delete_driver/:id',async(req,res)=>{
    var data=await exe(`delete from driver_reg_info where driver_id='${req.params.id}'`);
    res.redirect('/manager/add_driver')
})
router.get('/newspaper_trip_list',async(req,res)=>{
    var obj={"lists":await exe(`
        SELECT nt.*,
               dri.driver_name main_driver_name,
               (select newspaper_name from newspaper np where np.newspaper_id=nt.newspaper_id) newspaper_name 
        FROM newspaper_trip nt,driver_reg_info dri 
        WHERE dri.driver_id=nt.driver_id`)}
        console.log(obj)
    res.render('manager/newspaper_trip_list.ejs',obj)
    // res.send(obj)
})
router.get('/approve_newspaper_trip/:id',async(req,res)=>{
    var data=await exe(`update newspaper_trip set status='success' where newspaper_trip_id='${req.params.id}'`);
    res.redirect('/manager/newspaper_trip_list')
})
module.exports = router;

