var express = require("express");
var router = express.Router();
var exe= require("./../conn");
// const { route } = require("./admin_route");


// LOGIN START 

function checklogin(req, res, next) 
{
    req.session.admin_login_id = 3;
    if(req.session.admin_login_id != undefined)
        next();
    else 
        res.send("<script> alert('Invalid Login');location.href='/admin/login';</script>")        
}

router.get("/admin_logout_main", async (req,res)=>{
    if(req.session){
        req.session.admin_login_id = undefined
        res.redirect("/admin/login")
    }
})

router.get("/", checklogin, async (req, res) => {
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

    // console.log(obj);
    res.render("admin/admin.ejs", obj);
});

// Home Page 
// router.get("/", async function(req,res){
//     res.render("admin/admin.ejs");
// });
router.get('/manage_home_slider',checklogin,async(req,res)=>{
    var obj={"slides":await exe(`select * from home_slider`)}
    res.render('admin/home/slider.ejs',obj)
})
router.post('/manage_home_slider',async(req,res)=>{
    var d=req.body;
    if(req.files){
        var file_name=new Date().getTime()+".png";
        req.files.slider_image.mv("public/uploads/"+file_name);
    }
    var data=await exe(`insert into home_slider (slider_heading,slider_image,slider_description)values('${d.slider_heading}','${file_name}','${d.slider_description}')`)
    console.log(data)
    res.redirect('/admin/manage_home_slider')
})
router.get('/update_home_slider/:id',checklogin,async(req,res)=>{
    var obj={"sliders":await exe(`select * from home_slider where home_slider_id='${req.params.id}'`)}
    res.render('admin/home/update_home_slider.ejs',obj)
})
router.post('/update_home_slider',async(req,res)=>{
    var d=req.body;
    if(req.files){
        var file_name=new Date().getTime()+".png";
        req.files.slider_image.mv("public/uploads/"+file_name);
    }
    var data=await exe(`update home_slider set slider_heading='${d.slider_heading}',slider_image='${file_name}',slider_description='${d.slider_description}' where home_slider_id='${d.home_slider_id}'`)
    res.redirect('/admin/manage_home_slider')
})
router.get('/delete_home_slider/:id',checklogin,async(req,res)=>{
    var data=await exe(`delete from home_slider where home_slider_id='${req.params.id}'`)
    res.redirect('/admin/manage_home_slider')
})
router.get('/manage_home_sub_slider',checklogin,async(req,res)=>{
    var obj={"slides":await exe(`select * from home_sub_slider`)}
    res.render('admin/home/sub_slider.ejs',obj)
})
router.post('/manage_home_sub_slider',checklogin,async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into home_sub_slider(slider_heading,slider_sub_heading,class_name)values('${d.slider_heading}','${d.slider_sub_heading}','${d.class_name}')`)
    res.redirect('/admin/manage_home_sub_slider')
})
router.get('/delete_home_sub_slider/:id',checklogin,async(req,res)=>{
    var data=await exe(`delete from home_sub_slider where home_sub_slider_id='${req.params.id}'`);
    res.redirect('/admin/manage_home_sub_slider')
})

router.get('/edit_home_sub_slider/:id',checklogin,async(req,res)=>{
    var obj={"slides":await exe(`select * from home_sub_slider where home_sub_slider_id='${req.params.id}'`)}
    res.render('admin/home/edit_home_sub_slider.ejs',obj)
})
router.post('/update_home_sub_slider',async (req,res)=>{
    var d=req.body;
    var data=await exe(`update home_sub_slider set slider_heading='${d.slider_heading}',slider_sub_heading='${d.slider_sub_heading}',class_name='${d.class_name}' where home_sub_slider_id='${d.home_sub_slider_id}'`)
    res.redirect('/admin/manage_home_sub_slider')
})
router.get('/manage_home_services',checklogin,async(req,res)=>{
    var obj={"service_one":await exe(`select * from home_our_services1`),"our_services":await exe(`select * from home_our_service`)}
    res.render('admin/home/our_services.ejs',obj)
})
router.post('/update_home_our_services1',async(req,res)=>{
    var d=req.body;
    var data=await exe(`update home_our_services1 set our_services_heading1='${d.our_services_heading1}',our_services_heading2='${d.our_services_heading2}',our_services_description='${d.our_services_description}'`)
    res.redirect('/admin/manage_home_services')
})

router.post('/manage_home_our_services',async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into home_our_service(our_services_heading,our_services_sub_heading,our_services_icon_class)values('${d.our_services_heading}','${d.our_services_sub_heading}','${d.our_services_icon_class}')`)
    res.redirect('/admin/manage_home_services')
})
router.get('/delete_home_our_service/:id',checklogin,async(req,res)=>{
    var data=await exe(`delete from home_our_service where home_our_service_id='${req.params.id}'`)
    res.redirect('/admin/manage_home_services')
})

router.get('/edit_home_our_service/:id',checklogin,async(req,res)=>{
    var obj={"services":await exe(`select * from home_our_service where home_our_service_id='${req.params.id}'`)}
    res.render('admin/home/edit_home_our_service.ejs',obj)
})
router.post('/update_home_our_service',async(req,res)=>{
    var d=req.body;
    var data=await exe(`update home_our_service set our_services_heading='${d.our_services_heading}',our_services_sub_heading='${d.our_services_sub_heading}',our_services_icon_class='${d.our_services_icon_class}' where home_our_service_id='${d.home_our_service_id}'`)
    res.redirect('/admin/manage_home_services')
})
router.get('/manage_home_cool_facts',checklogin,async(req,res)=>{
    var obj={"cools":await exe(`select * from home_cool_fact1`),"facts":await exe(`select * from home_cool_facts`)}
    res.render('admin/home/manage_home_cool_facts.ejs',obj)
})
router.post('/update_home_cool_facts',async (req,res)=>{
    var d=req.body;
    var data =await exe(`update home_cool_fact1 set cool_facts_heading1='${d.cool_facts_heading1}',cool_facts_heading2='${d.cool_facts_heading2}',cool_facts_description='${d.cool_facts_description}'`)
    res.redirect('/admin/manage_home_cool_facts')
})
router.post('/manage_home_cool_facts',async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into home_cool_facts(cool_facts_heading,cool_facts_count,cool_facts_icon_class)values('${d.cool_facts_heading}','${d.cool_facts_count}','${d.cool_facts_icon_class}')`)
    res.redirect('/admin/manage_home_cool_facts')
})
router.get('/delete_home_cool_facts/:id',checklogin,async(req,res)=>{
    var data=await exe(`delete from home_cool_facts where home_cool_facts_id='${req.params.id}'`)
    res.redirect('/admin/manage_home_cool_facts')
})

router.get('/edit_home_cool_facts/:id',checklogin,async(req,res)=>{
    var obj={"facts":await exe(`select * from home_cool_facts where home_cool_facts_id='${req.params.id}'`)}
    res.render('admin/home/edit_home_cool_facts.ejs',obj)
})
router.post('/edit_home_cool_facts',async (req,res)=>{
    var d=req.body;
    var data=await exe(`update home_cool_facts set cool_facts_heading='${d.cool_facts_heading}' ,cool_facts_count='${d.cool_facts_count}',cool_facts_icon_class='${d.cool_facts_icon_class}' where home_cool_facts_id='${d.home_cool_facts_id}'`)
    res.redirect('/admin/manage_home_cool_facts')
})
router.get('/manage_home_driving_innovation',checklogin,async(req,res)=>{
    var obj={"drivings":await exe(`select * from home_driving_innovation`)}
    res.render('admin/home/manage_home_driving_innovation.ejs',obj)
})
router.post('/update_home_driving_innovation',async(req,res)=>{
    var d=req.body;
    if(req.files){
    var file_name=new Date().getTime()+".png";
    req.files.driving_innovation_image.mv("public/uploads/"+file_name);
    var data=await exe(`update home_driving_innovation set driving_innovation_image='${file_name}'`)
    }
    var data2=await exe(`update home_driving_innovation set driving_innovation_heading1='${d.driving_innovation_heading1}',driving_innovation_heading2='${d.driving_innovation_heading2}',driving_innovation_heading='${d.driving_innovation_heading}',driving_innovation_image_heading='${d.driving_innovation_image_heading}',driving_innovation_description='${d.driving_innovation_description}'`)
    res.redirect('/admin/manage_home_driving_innovation')
})
router.get('/manage_home_why_choose_us',checklogin,async (req,res)=>{
    var obj={"choose":await exe(`select * from home_why_choose_us1`),"us":await exe(`select * from home_why_choose_us`)}
    res.render('admin/home/manage_home_why_choose_us.ejs',obj)
})
router.post('/update_home_why_choose_us',async(req,res)=>{
    var d=req.body;
    var data=await exe(`update home_why_choose_us1 set why_choose_us_heading1='${d.why_choose_us_heading1}',why_choose_us_heading2='${d.why_choose_us_heading2}',why_choose_us_description='${d.why_choose_us_description}'`)
    res.redirect('/admin/manage_home_why_choose_us')
})
router.post('/manage_home_why_choose_us',async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into home_why_choose_us(why_choose_heading,why_choose_class,why_choose_description)values('${d.why_choose_heading}','${d.why_choose_class}','${d.why_choose_description}')`)
    res.redirect('/admin/manage_home_why_choose_us')
})
router.get('/delete_home_why_choose_us/:id',checklogin,async (req,res)=>{
    var data=await exe(`delete from home_why_choose_us where home_why_choose_us_id='${req.params.id}'`)
    res.redirect('/admin/manage_home_why_choose_us')
})

router.get('/edit_home_why_choose_us/:id',checklogin,async (req,res)=>{
    var obj={"choose":await exe(`select * from home_why_choose_us where home_why_choose_us_id='${req.params.id}'`)}
    res.render('admin/home/edit_home_why_choose_us.ejs',obj)
})
router.post('/edit_home_why_choose_us',async(req,res)=>{
    var d=req.body;
    var data=await exe(`update home_why_choose_us set why_choose_heading='${d.why_choose_heading}',why_choose_class='${d.why_choose_class}',why_choose_description='${d.why_choose_description}' where home_why_choose_us_id='${d.home_why_choose_us_id}'`)
    res.redirect('/admin/manage_home_why_choose_us')
})



router.get('/manage_home_client_says',checklogin,async(req,res)=>{
    var obj={"clients":await exe(`select * from home_client_says`)}
    res.render('admin/home/manage_home_client_says.ejs',obj)
})
router.post('/manage_client_says',async(req,res)=>{
    var d=req.body;
        var file_name=new Date().getTime()+'.png';
        req.files.client_image.mv('public/uploads/admin/'+file_name)    
        var data=await exe(`insert into home_client_says(client_name,client_profession,what_client_says,client_image)values('${d.client_name}','${d.client_profession}','${d.what_client_says}','${file_name}')`);
        // res.send(data)
        res.redirect('/admin/manage_home_client_says')
})
router.get('/delete_home_client_says/:id',checklogin,async(req,res)=>{
    var data=await exe(`delete from home_client_says where home_client_says_id='${req.params.id}'`)
    res.redirect('/admin/manage_home_client_says')
})
router.get('/edit_home_client_says/:id',checklogin,async(req,res)=>{
    var obj={"clients":await exe(`select * from home_client_says where home_client_says_id='${req.params.id}'`)}
    res.render('admin/home/edit_home_client_says.ejs',obj)
})
router.post('/update_client_says',async(req,res)=>{
    var d=req.body;
    if(req.files){
        var file_name=new Date().getTime()+'.png';
        req.files.client_image.mv('public/uploads/admin/'+file_name)    
        var data=await exe(`update home_client_says set client_image='${file_name}' where home_client_says_id='${d.home_client_says_id}'`)
    }
    var data=await exe(`update home_client_says set client_name ='${d.client_name}',client_profession ='${d.client_profession}',what_client_says ='${d.what_client_says}'where home_client_says_id='${d.home_client_says_id}'`)
    // res.send(data)
    res.redirect('/admin/manage_home_client_says')
})
// Home Page End 


// contact Us 
// contact slider 
router.get("/manage_slider",checklogin, async function(req,res){
   // CREATE TABLE contact_slider (contact_slider_id INT PRIMARY KEY AUTO_INCREMENT, slider_title TEXT, slider_image TEXT);
   var slider_info = await exe(`SELECT * FROM contact_slider`);
   var obj ={"slider_info":slider_info}
    res.render("admin/contact_us/slider.ejs",obj);
});

router.post("/update_slider",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.slider_image.mv("public/uploads/admin/contact_us/"+file_name);
    // var sql = `INSERT INTO contact_slider (slider_title , slider_image ) VALUES('${d.slider_title}', '${file_name}')`;
    var sql = `UPDATE contact_slider SET slider_title = '${d.slider_title}', slider_image = '${file_name}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_slider");
});

// contact info 
router.get("/manage_contact_info",checklogin,async function(req,res){
    //CREATE TABLE contact_info (contact_info_id INT PRIMARY KEY AUTO_INCREMENT , title TEXT,disc TEXT ,address TEXT , email TEXT, phone VARCHAR(15));
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var obj = {"contact_info":contact_info}
    res.render("admin/contact_us/contact_info.ejs",obj)
});

router.post("/update_contact_info",async function(req,res){
    var d = req.body;
    // var sql = INSERT INTO contact_info (title ,disc  ,address  , email , phone )  VALUES("${d.title}", "${d.disc}", "${d.address}", "${d.email}", "${d.phone}");
    var sql = `UPDATE contact_info SET title = "${d.title}", disc = "${d.disc}", timing = "${d.timing}", address = "${d.address}", email = "${d.email}", phone = "${d.phone}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_contact_info");
   
});

// social media links

router.get("/manage_social_media",checklogin,async function(req,res){
    //CREATE TABLE social_media (social_media_id INT PRIMARY KEY AUTO_INCREMENT,icon TEXT ,url TEXT);
    var social_media_list = await exe(`SELECT * FROM social_media`)
    var obj = {"social_media_list":social_media_list}
    res.render("admin/contact_us/social_media.ejs",obj);
});

router.post("/save_social_media",async function(req,res){
    var d = req.body;
    var sql = `INSERT INTO social_media (icon ,url)  VALUES("${d.icon}", "${d.url}")`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_social_media");
   
});

router.get("/edit_social_media/:id",checklogin,async function(req,res){
    var social_media_info = await exe(`SELECT * FROM social_media WHERE social_media_id = '${req.params.id}'`);
    var data = {"social_media_info":social_media_info};

    res.render("admin/contact_us/edit_social_media.ejs",data);
});

router.post("/update_social_media",async function(req,res){
    var d = req.body;
    var sql = `UPDATE social_media SET icon = "${d.icon}", url = "${d.url}" WHERE social_media_id = '${d.social_media_id}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_social_media");
   
});

router.get("/delete_social_media/:id",checklogin,async function(req,res){
    var sql = `DELETE FROM social_media WHERE social_media_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_social_media");
});

// map 

router.get("/manage_map",checklogin, async function(req,res){
    //CREATE TABLE contact_map (contact_map INT PRIMARY KEY AUTO_INCREMENT,location TEXT );
    var contact_map_list = await exe(`SELECT * FROM contact_map`);
    var obj = {"contact_map_list":contact_map_list}
     res.render("admin/contact_us/map.ejs",obj);
 });
 router.post("/update_map", async function(req,res){
    var d = req.body;
    // var sql = `INSERT INTO contact_map (location) VALUES('${d.location}')`;

    var sql = `UPDATE contact_map SET location = '${d.location}'`;

    var data = await exe (sql);
    res.redirect("/admin/manage_map");
});

// inquiry List
router.get("/manage_inquiry",checklogin,async function(req,res){
    var inquiry_list = await exe(`SELECT * FROM inquiry`);
    var obj = {"inquiry_list":inquiry_list};
    res.render("admin/contact_us/inquiry.ejs",obj);
});

router.get("/delete_inquiry/:id",checklogin, async function(req,res){
    var sql = `DELETE FROM inquiry WHERE inquiry_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_inquiry");
});























router.get('/login',function(req, res)
{
    res.render("admin/login.ejs")
});

router.post("/do_admin_login", async (req,res)=>{
    var d =req.body;
    var sql = `SELECT * FROM admin_login_data WHERE (admin_email = '${d.admin_mobile}' OR admin_mobile = '${d.admin_mobile}') AND admin_password = '${d.admin_password}'`;

    var data = await exe(sql);
    if(data.length > 0){
        req.session.admin_login_id =data[0].admin_login_id;
        res.redirect("/admin/")
    }
    else{
        res.redirect("/admin/login")
    }
    // console.log(data)
})

// LOGIN END 

// LOGOUT 

router.get("/logout",async (req, res, next)=>{
    if(req.session){
        req.session.destroy(function (err) {
            if (err){
                return next (err);
            }else{
                res.redirect("/admin/login")
            }
        })
    }
})

// LOGOUT END 


router.get("/driver_data", async (req,res)=>{
    var admin_info =await exe (`SELECT * FROM admin_login_data`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);
    var obj ={"admin_info":admin_info[0],"driver_reg_data":driver_reg_data}
    res.render("admin/driver_data.ejs",obj)
    // console.log(driver_reg_data)
});

// APPROVE 
router.get("/approved_manager/:manager_id/:approve", async (req,res)=>{
    var sql =`UPDATE manager_reg SET status ="${req.params.approve}" WHERE manager_id =${req.params.manager_id}`;
    var data = await exe(sql)
    res.redirect("/admin/manager_data")
 });

//  rejects
router.get("/reject_manager/:manager_id/:reject",async (req,res)=>{
var sql =`UPDATE manager_reg SET status ="${req.params.reject}" WHERE manager_id =${req.params.manager_id}`;
var data = await exe(sql)
res.redirect("/admin/manager_data")
});

// DELETE 
router.get("/delete_driver/:driver_id",async (req,res)=>{
    var sql =`DELETE FROM driver_reg_info WHERE driver_id =${req.params.driver_id}`
    var data = await exe(sql);
    res.redirect("/admin/driver_data")
});


router.get("/delete_manager/:manager_id",async (req,res)=>{
    var sql =`DELETE FROM manager_reg WHERE manager_id =${req.params.manager_id}`
    var data = await exe(sql);
    res.redirect("/admin/manager_data")
});
router.get('/manager_data',async(req,res)=>{
    var manager_data =await exe(`SELECT * FROM manager_reg`);
    var obj ={"manager_data":manager_data}
    res.render("admin/manager_data.ejs",obj)
})
















// company info 
router.get("/manage_company_info",async function(req,res){
    //CREATE TABLE company_info (company_info_id INT PRIMARY KEY AUTO_INCREMENT ,company_name TEXT ,company_logo TEXT,company_details TEXT);
    var company_info_list = await exe(`SELECT * FROM company_info`);
    var obj = {"company_info_list":company_info_list};
    res.render("admin/company_info/company_info.ejs",obj);
});

router.post("/update_company_info",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.company_logo.mv("public/uploads/admin/company_logo/"+file_name);
    // var sql = `INSERT INTO company_info (company_name  ,company_logo ,company_details ) VALUES('${d.company_name}', '${file_name}','${d.company_details}')`;
    var sql = `UPDATE company_info SET company_name = '${d.company_name}', company_logo = '${file_name}', company_details = '${d.company_details}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_company_info");
});

//company info END 

// contact Us 
// contact slider 
router.get("/manage_slider", async function(req,res){
   // CREATE TABLE contact_slider (contact_slider_id INT PRIMARY KEY AUTO_INCREMENT, slider_title TEXT, slider_image TEXT);
   var slider_info = await exe(`SELECT * FROM contact_slider`);
   var obj ={"slider_info":slider_info}
    res.render("admin/contact_us/slider.ejs",obj);
});

router.post("/update_slider",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.slider_image.mv("public/uploads/admin/contact_us/"+file_name);
    // var sql = `INSERT INTO contact_slider (slider_title , slider_image ) VALUES('${d.slider_title}', '${file_name}')`;
    var sql = `UPDATE contact_slider SET slider_title = '${d.slider_title}', slider_image = '${file_name}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_slider");
});

// contact info 
router.get("/manage_contact_info",async function(req,res){
    //CREATE TABLE contact_info (contact_info_id INT PRIMARY KEY AUTO_INCREMENT , title TEXT,disc TEXT ,address TEXT , email TEXT, phone VARCHAR(15));
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var obj = {"contact_info":contact_info}
    res.render("admin/contact_us/contact_info.ejs",obj)
});

router.post("/update_contact_info",async function(req,res){
    var d = req.body;
    // var sql = `INSERT INTO contact_info (title ,disc  ,address  , email , phone )  VALUES("${d.title}", "${d.disc}", "${d.address}", "${d.email}", "${d.phone}")`;
    var sql = `UPDATE contact_info SET title = "${d.title}", disc = "${d.disc}", address = "${d.address}", email = "${d.email}", phone = "${d.phone}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_contact_info");
   
});

// social media links

router.get("/manage_social_media",async function(req,res){
    //CREATE TABLE social_media (social_media_id INT PRIMARY KEY AUTO_INCREMENT,icon TEXT ,url TEXT);
    var social_media_list = await exe(`SELECT * FROM social_media`)
    var obj = {"social_media_list":social_media_list}
    res.render("admin/contact_us/social_media.ejs",obj);
});

router.post("/save_social_media",async function(req,res){
    var d = req.body;
    var sql = `INSERT INTO social_media (icon ,url)  VALUES("${d.icon}", "${d.url}")`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_social_media");
   
});

router.get("/edit_social_media/:id",async function(req,res){
    var social_media_info = await exe(`SELECT * FROM social_media WHERE social_media_id = '${req.params.id}'`);
    var data = {"social_media_info":social_media_info};

    res.render("admin/contact_us/edit_social_media.ejs",data);
});

router.post("/update_social_media",async function(req,res){
    var d = req.body;
    var sql = `UPDATE social_media SET icon = "${d.icon}", url = "${d.url}" WHERE social_media_id = '${d.social_media_id}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_social_media");
   
});

router.get("/delete_social_media/:id",async function(req,res){
    var sql = `DELETE FROM social_media WHERE social_media_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_social_media");
});

// map 

router.get("/manage_map", async function(req,res){
    //CREATE TABLE contact_map (contact_map INT PRIMARY KEY AUTO_INCREMENT,location TEXT );
    var contact_map_list = await exe(`SELECT * FROM contact_map`);
    var obj = {"contact_map_list":contact_map_list}
     res.render("admin/contact_us/map.ejs",obj);
 });
 router.post("/update_map", async function(req,res){
    var d = req.body;
    // var sql = `INSERT INTO contact_map (location) VALUES('${d.location}')`;

    var sql = `UPDATE contact_map SET location = '${d.location}'`;

    var data = await exe (sql);
    res.redirect("/admin/manage_map");
});

// inquiry List
router.get("/manage_inquiry",async function(req,res){
    var inquiry_list = await exe(`SELECT * FROM inquiry`);
    var obj = {"inquiry_list":inquiry_list};
    res.render("admin/contact_us/inquiry.ejs",obj);
});

router.get("/delete_inquiry/:id",async function(req,res){
    var sql = `DELETE FROM inquiry WHERE inquiry_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_inquiry");
});

// Our Services start
// services slider 
router.get("/manage_our_services_slider", async function(req,res){
    // CREATE TABLE our_services_slider (our_services_slider_id INT PRIMARY KEY AUTO_INCREMENT, slider_title TEXT, slider_image TEXT);
    var slider_info = await exe(`SELECT * FROM our_services_slider`);
    var obj ={"slider_info":slider_info}
     res.render("admin/our_services/slider.ejs",obj);
 });
 router.post("/update_our_services_slider",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.slider_image.mv("public/uploads/admin/our_services/"+file_name);
    // var sql = `INSERT INTO our_services_slider (slider_title , slider_image ) VALUES('${d.slider_title}', '${file_name}')`;
    var sql = `UPDATE our_services_slider SET slider_title = '${d.slider_title}', slider_image = '${file_name}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_our_services_slider");
});

//services Card
router.get("/manage_our_services_card",async function(req,res){
    //CREATE TABLE our_services_card (our_services_card_id INT PRIMARY KEY AUTO_INCREMENT, card_title  TEXT, card_image TEXT,card_model_title TEXT,card_model_disc TEXT);
    var our_services_card_list = await exe(`SELECT * FROM our_services_card`);
    var obj = {'our_services_card_list':our_services_card_list};
    res.render("admin/our_services/our_service_card.ejs",obj);
});

router.post("/save_our_services_card",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.card_image.mv("public/uploads/admin/our_services/cards/"+file_name);
    var sql = `INSERT INTO our_services_card ( card_title  , card_image ,card_model_title ,card_model_disc  ) VALUES("${d.card_title}", "${file_name}","${d.card_model_title}","${d.card_model_disc}")`;
    var data = await exe(sql);
    res.redirect("/admin/manage_our_services_card")
});

router.get("/edit_our_services_card/:id",async function(req,res){
    var our_services_card_list = await exe(`SELECT * FROM our_services_card WHERE our_services_card_id = '${req.params.id}'`);
    var obj = {'our_services_card_list':our_services_card_list};
    res.render("admin/our_services/edit_our_service_card.ejs",obj);
});
router.post("/update_our_services_card",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.card_image.mv("public/uploads/admin/our_services/cards/"+file_name);
    // var sql = `INSERT INTO our_services_card ( card_title  , card_image ,card_model_title ,card_model_disc  ) VALUES("${d.card_title}", "${file_name}","${d.card_model_title}","${d.card_model_disc}")`;
    var sql = `UPDATE our_services_card SET card_title = '${d.card_title}', card_image = '${file_name}',card_model_title = '${d.card_model_title}',card_model_disc = '${d.card_model_disc}' WHERE our_services_card_id ='${d.our_services_card_id}'`;

    var data = await exe(sql);
    res.redirect("/admin/manage_our_services_card")
});

router.get("/delete_our_services_card/:id",async function(req,res){
    var sql = `DELETE FROM our_services_card WHERE our_services_card_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_our_services_card");
});

//services Card end

//service info
router.get("/manage_our_services_info", async function(req,res){
    // CREATE TABLE our_services_info (our_services_info_id INT PRIMARY KEY AUTO_INCREMENT,service_info_title1 TEXT,service_info_disc TEXT ,service_info_title2 TEXT, service_info_image TEXT);
    var service_info = await exe(`SELECT * FROM our_services_info`);
    var obj ={"service_info":service_info}
     res.render("admin/our_services/service_info.ejs",obj);
 });

 

 router.post("/update_our_services_info",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.service_info_image.mv("public/uploads/admin/our_services/services_info/"+file_name);
    // var sql = `INSERT INTO our_services_info ( service_info_title1 ,service_info_disc  ,service_info_title2 , service_info_image ) VALUES("${d.service_info_title1}", "${d.service_info_disc}","${d.service_info_title2}","${file_name}")`;
    var sql = `UPDATE our_services_info SET  service_info_title1 = "${d. service_info_title1}",service_info_disc = "${d. service_info_disc}",service_info_title2 = "${d. service_info_title2}",service_info_image = "${file_name}"`;

    var data = await exe(sql);
    res.redirect("/admin/manage_our_services_info");
});
//service info End

//type of news start
router.get("/manage_type_of_news", async function(req,res){
    // CREATE TABLE type_of_news (type_of_news_id INT PRIMARY KEY AUTO_INCREMENT,type_of_news_title TEXT,type_of_news_disc TEXT);
    var type_of_news_list = await exe(`SELECT * FROM type_of_news`);
    var obj = {"type_of_news_list":type_of_news_list}
     res.render("admin/our_services/type_of_news.ejs",obj);
 });

 router.post("/save_type_of_news",async function(req,res){
    var d = req.body;
    var sql = `INSERT INTO type_of_news ( type_of_news_title ,type_of_news_disc   ) VALUES("${d.type_of_news_title}","${d.type_of_news_disc}")`;
    var data = await exe(sql);
    res.redirect("/admin/manage_type_of_news");
});

router.get("/edit_type_of_news/:id",async function(req,res){
    var type_of_news_list = await exe(`SELECT * FROM type_of_news WHERE type_of_news_id = '${req.params.id}'`);
    var obj = {'type_of_news_list':type_of_news_list};
    res.render("admin/our_services/edit_type_of_news.ejs",obj);
});

router.post("/update_type_of_news",async function(req,res){
    var d = req.body;
    var sql = `UPDATE type_of_news  SET type_of_news_title ="${d.type_of_news_title}" , type_of_news_disc ="${d.type_of_news_disc}" WHERE type_of_news_id = "${d.type_of_news_id}"` 
    var data = await exe(sql);
    res.redirect("/admin/manage_type_of_news");
});


router.get("/delete_type_of_news/:id",async function(req,res){
    var sql = `DELETE FROM type_of_news WHERE type_of_news_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_type_of_news");
});
//type of news start end

// Our Services end

//About Us Start
//About Us slider start
router.get("/manage_about_us_slider", async function(req,res){
    // CREATE TABLE about_us_slider (about_us_slider_id INT PRIMARY KEY AUTO_INCREMENT, slider_title TEXT, slider_image TEXT);
    var slider_info = await exe(`SELECT * FROM about_us_slider`);
    var obj ={"slider_info":slider_info};
     res.render("admin/about_us/slider.ejs",obj);
 });
 router.post("/update_about_us_slider",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.slider_image.mv("public/uploads/admin/about_us/"+file_name);
    // var sql = `INSERT INTO about_us_slider (slider_title , slider_image ) VALUES('${d.slider_title}', '${file_name}')`;
    var sql = `UPDATE about_us_slider SET slider_title = '${d.slider_title}', slider_image = '${file_name}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_about_us_slider");
});
//About Us slider end

//About Us info start
router.get("/manage_about_us_info", async function(req,res){
    // CREATE TABLE about_us_info (about_us_info_id INT PRIMARY KEY AUTO_INCREMENT, about_title TEXT, about_disc TEXT, mission_title TEXT, mission_disc TEXT,mission_image TEXT, vission_title TEXT, vission_disc TEXT, vission_image TEXT );
    var about_us_info  = await exe(`SELECT * FROM about_us_info`);
    var obj = {"about_us_info":about_us_info};
     res.render("admin/about_us/about_us_info.ejs",obj);
 });
 router.post("/update_about_us_info",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.mission_image.mv("public/uploads/admin/about_us/mission/"+file_name);
    var file_name1 = new Date().getTime()+".jpg";
    req.files.vission_image.mv("public/uploads/admin/about_us/vission/"+file_name1);
    // var sql = `INSERT INTO about_us_info (about_title , about_disc , mission_title , mission_disc ,mission_image , vission_title , vission_disc , vission_image ) VALUES("${d.about_title}","${d.about_disc}","${d.mission_title}","${d.mission_disc}", "${file_name}","${d.vission_title}","${d.vission_disc}","${file_name1}")`;
    var sql = `UPDATE about_us_info SET about_title = "${d.about_title}",about_disc = "${d.about_disc}",mission_title = "${d.mission_title}",mission_disc = "${d.mission_disc}", mission_image = "${file_name}",vission_title = "${d.vission_title}", vission_disc = "${d.vission_disc}", vission_image = "${file_name1}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_about_us_info");
});

//About Us info end

//team start
router.get("/manage_team", async function(req,res){
    //CREATE TABLE team (team_id INT PRIMARY KEY AUTO_INCREMENT, person_name TEXT , person_role TEXT , person_image TEXT);
    var team_list = await exe(`SELECT * FROM team`);
    var obj = {"team_list":team_list}
     res.render("admin/about_us/team.ejs",obj);
 });

 router.post("/save_team",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.person_image.mv("public/uploads/admin/about_us/team/"+file_name);
    var sql = `INSERT INTO team (person_name  , person_role  , person_image  ) VALUES("${d.person_name}","${d.person_role}","${file_name}")`;
    var data = await exe(sql);
    res.redirect("/admin/manage_team");
});

router.get("/edit_team/:id",async function(req,res){
    var team_list = await exe(`SELECT * FROM team WHERE team_id = '${req.params.id}'`);
    var obj = {'team_list':team_list};
    res.render("admin/about_us/edit_team.ejs",obj);
});

router.post("/update_team",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.person_image.mv("public/uploads/admin/about_us/team/"+file_name);
    var sql = `UPDATE team SET person_name = "${d.person_name}" , person_role = "${d.person_role}" , person_image = "${file_name}" WHERE team_id =  "${d.team_id}" `
    var data = await exe(sql);
    res.redirect("/admin/manage_team");
});

router.get("/delete_team/:id",async function(req,res){
    var sql = `DELETE FROM team WHERE team_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_team");
});

//team end

//About Us End

//Blog Start
//blog slider
router.get("/manage_blog_slider", async function(req,res){
    // CREATE TABLE blog_slider (blog_slider_id INT PRIMARY KEY AUTO_INCREMENT, slider_title TEXT, slider_image TEXT);
    var slider_info = await exe(`SELECT * FROM blog_slider`);
    var obj ={"slider_info":slider_info};
     res.render("admin/blog/slider.ejs",obj);
 });
 router.post("/update_blog_slider",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.slider_image.mv("public/uploads/admin/blog/slider/"+file_name);
    // var sql = `INSERT INTO blog_slider (slider_title , slider_image ) VALUES('${d.slider_title}', '${file_name}')`;
    var sql = `UPDATE blog_slider SET slider_title = '${d.slider_title}', slider_image = '${file_name}'`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_blog_slider");
});

//blog post
router.get("/manage_blog_post", async function(req,res){
    // CREATE TABLE blog_post (blog_post_id INT PRIMARY KEY AUTO_INCREMENT, blog_post_title TEXT,blog_post_disc TEXT,button_text TEXT,button_url TEXT, blog_post_image TEXT);
    var blog_post_list = await exe(`SELECT * FROM blog_post`);
    var obj = {"blog_post_list":blog_post_list}

     res.render("admin/blog/blog_post.ejs",obj);
 });

 router.post("/save_blog_post",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.blog_post_image.mv("public/uploads/admin/blog/blog_post/"+file_name);
    var sql = `INSERT INTO blog_post (blog_post_title ,blog_post_disc ,button_text ,button_url , blog_post_image ) VALUES("${d.blog_post_title}","${d.blog_post_disc}","${d.button_text}","${d.button_url}", "${file_name}")`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_blog_post");
});

router.get("/edit_blog_post/:id",async function(req,res){
    var blog_post_list = await exe(`SELECT * FROM blog_post WHERE blog_post_id = '${req.params.id}'`);
    var obj = {'blog_post_list':blog_post_list};
    res.render("admin/blog/edit_blog_post.ejs",obj);
});

router.post("/update_blog_post",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.blog_post_image.mv("public/uploads/admin/blog/blog_post/"+file_name);
    var sql = `UPDATE blog_post SET blog_post_title = "${d.blog_post_title}",blog_post_disc = "${d.blog_post_disc}",button_text = "${d.button_text}",button_url = "${d.button_url}", blog_post_image = "${file_name}" WHERE blog_post_id = "${d.blog_post_id}" `;
    var data = await exe (sql); 
    res.redirect("/admin/manage_blog_post");
});

router.get("/delete_blog_post/:id",async function(req,res){
    var sql = `DELETE FROM blog_post WHERE blog_post_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_blog_post");
});

// blog about 

router.get("/manage_blog_about", async function(req,res){
    // CREATE TABLE blog_about (blog_about_id INT PRIMARY KEY AUTO_INCREMENT, about_title TEXT, about_disc TEXT);
    var blog_about_info = await exe(`SELECT * FROM blog_about`);
    var obj ={"blog_about_info":blog_about_info};
     res.render("admin/blog/blog_about.ejs",obj);
 });
 router.post("/update_blog_about",async function(req,res){
    var d = req.body;
    // var sql = `INSERT INTO blog_about (about_title , about_disc ) VALUES("${d.about_title}", "${d.about_disc}")`;
    var sql = `UPDATE blog_about SET about_title = "${d.about_title}", about_disc = "${d.about_disc}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_blog_about");
});

// Recent Posts 
router.get("/manage_recent_post", async function(req,res){
    // CREATE TABLE recent_post (recent_post_id INT PRIMARY KEY AUTO_INCREMENT,recent_post_title TEXT,recent_post_image TEXT,recent_post_disc TEXT);
    var recent_post_info = await exe(`SELECT * FROM recent_post`);
    var obj ={"recent_post_info":recent_post_info};
     res.render("admin/blog/recent_post.ejs",obj);
 });
 router.post("/save_recent_post",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.recent_post_image.mv("public/uploads/admin/blog/recent_post/"+file_name);
    var sql = `INSERT INTO recent_post (recent_post_title ,recent_post_image ,recent_post_disc ,recent_post_url ) VALUES("${d.recent_post_title}","${file_name}","${d.recent_post_disc}","${d.recent_post_url}")`;
    // var sql = `UPDATE recent_post SET recent_post_title = "${d.recent_post_title}", recent_post_image = "${file_name}", recent_post_disc = "${d.recent_post_disc}", , recent_post_url = "${d.recent_post_url}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_recent_post");
});

router.get("/edit_recent_post/:id",async function(req,res){
    var recent_post_info = await exe(`SELECT * FROM recent_post WHERE recent_post_id = '${req.params.id}'`);
    var obj = {'recent_post_info':recent_post_info};
    res.render("admin/blog/edit_recent_post.ejs",obj);
});

router.post("/update_recent_post",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.recent_post_image.mv("public/uploads/admin/blog/recent_post/"+file_name);
    var sql = `UPDATE recent_post SET recent_post_title = "${d.recent_post_title}", recent_post_image = "${file_name}", recent_post_disc = "${d.recent_post_disc}", , recent_post_url = "${d.recent_post_url}" WHERE recent_post_id = "${d.recent_post_id} `;
    var data = await exe (sql); 
    res.redirect("/admin/manage_recent_post");
});

router.get("/delete_recent_post/:id",async function(req,res){
    var sql = `DELETE FROM recent_post WHERE recent_post_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_recent_post");
});

// E-News Paper 

router.get("/manage_e_news_paper", async function(req,res){
    // CREATE TABLE e_news_paper (e_news_paper_id INT PRIMARY KEY AUTO_INCREMENT,e_news_paper_title TEXT,e_news_paper_image TEXT,e_news_paper_url TEXT);
    var e_news_paper_info = await exe(`SELECT * FROM e_news_paper`);
    var obj ={"e_news_paper_info":e_news_paper_info};
     res.render("admin/blog/e_news_paper.ejs",obj);
 });

 router.post("/save_e_news_paper",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.e_news_paper_image.mv("public/uploads/admin/blog/e_news_paper/"+file_name);
    var sql = `INSERT INTO e_news_paper (e_news_paper_title ,e_news_paper_image ,e_news_paper_url ) VALUES("${d.e_news_paper_title}","${file_name}","${d.e_news_paper_url}")`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_e_news_paper");
});

router.get("/edit_e_news_paper/:id",async function(req,res){
    var e_news_paper_info = await exe(`SELECT * FROM e_news_paper WHERE e_news_paper_id = '${req.params.id}'`);
    var obj = {'e_news_paper_info':e_news_paper_info};
    res.render("admin/blog/edit_e_news_paper.ejs",obj);
});

router.post("/update_e_news_paper",async function(req,res){
    var d = req.body;
    var file_name = new Date().getTime()+".png";
    req.files.e_news_paper_image.mv("public/uploads/admin/blog/e_news_paper/"+file_name);
    var sql = `UPDATE e_news_paper SET e_news_paper_title = "${d.e_news_paper_title}", e_news_paper_image = "${file_name}" , e_news_paper_url = "${d.e_news_paper_url}" WHERE e_news_paper_id ="${d.e_news_paper_id}"`;
    var data = await exe (sql); 
    res.redirect("/admin/manage_e_news_paper");
});

router.get("/delete_e_news_paper/:id",async function(req,res){
    var sql = `DELETE FROM e_news_paper WHERE e_news_paper_id = '${req.params.id}'`;
    var data = await exe(sql);
    
    res.redirect("/admin/manage_e_news_paper");
});


router.get('/newsletters_msg',async(req,res)=>{
    var obj={"lists":await exe(`select * from newsletters`)}
    res.render('admin/newsletters.ejs',obj)
})
router.post('/send_newsletters',async(req,res)=>{
    console.log(req.files);
    console.log(req.body)
    var data=await exe(`insert into newsletters_data(newsletters_data)values('${editorContent}')`)
    console.log(data)
    })
module.exports = router;