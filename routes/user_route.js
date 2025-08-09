var express = require("express");
var router = express.Router();
var exe= require("./../conn");



function islogin(req){
    if(req.session.driver_id){
        return true;
    }
    else{
        return false;
    }
}

function checklogin(req, res, next) {
    if (req.session.driver_id === undefined) {
        res.send("<script> alert('Login First');location.href='/driver_login';</script>");
    } else {
        next();
    }
}
router.get('/',async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var slider=await exe(`select * from home_slider`)
    var sub_slider=await exe(`select * from home_sub_slider`)
    var service1=await exe(`select * from home_our_services1`)
    var service2=await exe(`select * from home_our_service`)
    var facts1=await exe(`select * from home_cool_fact1`)
    var facts2=await exe(`select * from home_cool_facts`)
    var innovation=await exe(`select * from home_driving_innovation`)
    var why_choose1=await exe(`select * from home_why_choose_us1`)
    var why_choose2=await exe(`select * from home_why_choose_us`)
    var client_says=await exe(`select * from home_client_says`)
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    console.log(islogin(req))
    var count=await exe(`select page_view from page_view`)
    var updated_count=await exe(`update page_view set page_view='${count[0].page_view+1}'`)
    var obj={'newspapers':await exe(`select * from newspaper`),"slider":slider  ,'sub_slider':sub_slider,'service1':service1,"service2":service2,'facts1':facts1,"facts2":facts2,"innovation":innovation,'why_choose1':why_choose1,"why_choose2":why_choose2,"client_says":client_says,"islogin":islogin(req),"social_media":social_media,"contact_info":contact_info,"driver_reg_data":driver_reg_data}
    res.render('user/home/home.ejs',obj)
})
router.get('/services',async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"islogin":islogin,"slider":await exe(`select * from our_services_slider`),"service_card":await exe(`select * from our_services_card`),"our_services_info":await exe(`select * from our_services_info`),"type_of_news":await exe(`select * from type_of_news`),"contact_info":contact_info,"social_media":social_media,"driver_reg_data":driver_reg_data}
    res.render('user/home/services.ejs',obj)
})
router.get('/about',async(req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"islogin":islogin(req),"about_us_slider":await exe(`select * from about_us_slider`),"about_us_info":await exe(`select * from about_us_info`),"team":await exe(`select * from team`),"contact_info":contact_info,"social_media":social_media,"driver_reg_data":driver_reg_data}
    res.render('user/home/about.ejs',obj)
})
router.post('/find_newspaper_valid', async (req, res) => {
    var d = req.body;

    var data = await exe(`select * from newspaper where newspaper_id='${d.newspaper}'`);
    console.log(d, data);

    if (data[0].newspaper_count >= d.count && data[0].newspaper_count > 0) {
        res.json({
            newspaper_sell: data[0].newspaper_sell,
            min_count: 1, 
            max_count: data[0].newspaper_sell
        });
    } else {
        res.status(400).json({ error: "Invalid count" });
    }
});

router.post('/save_newspaper_trip',checklogin,async(req,res)=>{
    console.log(req.body)
    var d=req.body;
    var today_date=new Date().toISOString();
    var newspa=await exe(`select * from newspaper where newspaper_id='${d.newspaper_id}'`)
    var data=await exe(`insert into newspaper_trip(driver_id,start_location,end_location,date,kilometers,driver_name,bike_name,bike_no,newspaper_count,newspaper_id,driving_expense,status,today_date)values('${req.session.driver_id}','${d.start_location}','${d.end_location}','${d.date}','${d.kilometers}','${d.driver_name}','${d.bike_name}','${d.bike_no}','${d.newspaper_count}','${d.newspaper_id}','${d.driving_expense}','pending','${today_date}')`)
    var data2=await exe(`update newspaper set newspaper_sell='${(newspa[0].newspaper_sell)-Number(d.newspaper_count)}' where newspaper_id='${d.newspaper_id}'`)
    // console.log(newspa)
    console.log(data2)
    res.redirect('/trip_lists')
})
router.get('/blog',async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"blogs":await exe(`select * from blog_slider`),"islogin":islogin(req),"posts":await exe(`select * from blog_post`),'about':await exe(`select * from blog_about`),"recent_post":await exe(`select * from recent_post`),"e_news_paper":await exe(`select * from e_news_paper`),"contact_info":contact_info,"social_media":social_media,"driver_reg_data":driver_reg_data}
    res.render('user/home/blog.ejs',obj)
})    
router.get('/profile',checklogin,async(req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"driver_info":await exe(`select * from driver_reg_info where driver_id='${req.session.driver_id}'`),"islogin":islogin(req),"contact_info":contact_info,"social_media":social_media,"driver_reg_data":driver_reg_data}
    res.render('user/home/profile.ejs',obj)
})
router.get("/contact",async function(req,res){
    var slider_info = await exe(`SELECT * FROM contact_slider`);
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media_list = await exe(`SELECT * FROM social_media`);
    var contact_map_list = await exe(`SELECT * FROM contact_map`);
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj ={"slider_info":slider_info , "contact_info":contact_info ,"social_media_list":social_media_list,"contact_map_list":contact_map_list,"islogin":islogin(req),"social_media":social_media,"driver_reg_data":driver_reg_data}
    res.render("user/contact_page/contact.ejs",obj);
});
// inquiry 

router.post("/save_inquiry",async function(req,res){
    //CREATE TABLE inquiry (inquiry_id INT PRIMARY KEY AUTO_INCREMENT,name TEXT ,email TEXT ,phone TEXT,message TEXT);
    var d = req.body;
    var sql = `INSERT INTO inquiry (name ,email ,phone,message) VALUES('${d.name}','${d.email}','${d.phone}','${d.message}')`;
    var data = await exe (sql);
    res.redirect("/contact");
   
})







// DRIVER LOGIN

router.get("/driver_login",async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"contact_info":contact_info,"driver_reg_data":driver_reg_data,"social_media":social_media,"islogin":islogin(req)}
    res.render("user/driver_login.ejs",obj)
})
router.post('/driver_login',async(req,res)=>{
    var d=req.body;
    var sql=`select * from driver_reg_info where (driver_mobile='${d.driver_email_mobile}' or driver_email='${d.driver_email_mobile}')and driver_password='${d.driver_password}'`;
    var data=await exe(sql)
    console.log(sql)
    if(data.length>0){
        var drivers_id=data[0].driver_id
        if(data[0].driver_kyc==='' || data[0].driver_kyc==='incomplete'){
            req.session.driver_id=drivers_id;
            res.redirect('/driver_kyc')
         }else{
            req.session.driver_id=drivers_id;
            res.redirect('/add_trip')
        }
    }else{
    res.send('login problem')
}
})
router.get('/driver_kyc',checklogin, async (req, res) => {
        const result = await exe(`select * from driver_reg_info where driver_id='${req.session.driver_id}'`);
        // res.send(result);
        if (result.length > 0) {
            var contact_info = await exe(`SELECT * FROM contact_info`);
            var social_media = await exe(`SELECT * FROM social_media`);
            var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

            var obj = { "kycs": result,"islogin":islogin(req),"contact_info":contact_info,"social_media":social_media,"driver_reg_data":driver_reg_data};
            console.log(obj);
            res.render('user/driver_kyc.ejs', obj);
        } else {
            res.redirect('/driver_login');
        }
});

   
// MANAGER LOGIN 


router.post("/do_manager_login",async (req,res)=>{
    var d =req.body;
    var sql = `SELECT * 
               FROM manager_reg 
               WHERE (manager_email = '${d.manager_mobile}' OR manager_mobile = '${d.manager_mobile}') 
               AND manager_password = '${d.manager_password}' 
               AND status='approve' `;
    var data = await exe(sql);
    if(data.length > 0){
        req.session.manager_id =data[0].manager_id;
        res.redirect("/manager")
    }
    else{
        res.redirect("/manager_login")
    }
    console.log(data)
});


// LOGOUT MANAGER 

router.get("/do_logout_manager",async (req,res)=>{
    if(req.session){
        req.session.manager_id = undefined
        res.redirect("/manager_login")
    }
})

// END 




// MANAGER REG 
router.post("/save_managerForm", async (req,res)=>{
    var d = req.body;
    if(req.files){
        var manager_image =Math.random().toFixed(4)+" "+req.files.manager_image.name;
        req.files.manager_image.mv("public/uploads/"+manager_image)
    }
    var sql =`INSERT INTO manager_reg (manager_name,manager_mobile,manager_email,manager_password,manager_image,manager_desc) VALUES ('${d.manager_name}','${d.manager_mobile}','${d.manager_email}','${d.manager_password}','${manager_image}','${d.manager_desc}')`;
    var data = await exe(sql)
    // res.send(data)
    res.redirect("/manager_reg")
})

router.get("/manager_reg",async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);


    var obj={"social_media":social_media,"driver_reg_data":driver_reg_data, "contact_info":contact_info,"islogin":islogin(req)}
    res.render("user/manager_reg.ejs",obj)
});

router.get("/manager_login",async (req,res) =>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"social_media":social_media, "driver_reg_data":driver_reg_data, "contact_info":contact_info,"islogin":islogin(req)}
    res.render("user/manager_login.ejs",obj)
})
// END 


router.post('/update_driver_profile',checklogin,async(req,res)=>{
    
    if(req.files && req.files.driver_image){
        var file_name=new Date().getTime()+".png";
        req.files.driver_image.mv('public/uploads/'+file_name)
        var data1=await exe(`update driver_reg_info set driver_image='${file_name}' where driver_id='${req.session.driver_id}'`)
    }
    if(req.files){
        var d=req.body;
        var data2=await exe(`update driver_reg_info set driver_name='${d.driver_name}',driver_email='${d.driver_email}',driver_mobile='${d.driver_mobile}',driver_dob='${d.driver_dob}',driver_gender='${d.driver_gender}',driver_bikeNo='${d.driver_bikeNo}',driver_vehicle='${d.driver_vehicle}' where driver_id='${req.session.driver_id}'`)
}
// res.send(data)
    res.redirect('/profile')
})
router.post('/update_driver_profiles',checklogin,async(req,res)=>{
    
    if(req.files && req.files.driver_image){
        var file_name=new Date().getTime()+".png";
        req.files.driver_image.mv('public/uploads/'+file_name)
        var data1=await exe(`update driver_reg_info set driver_image='${file_name}' where driver_id='${req.session.driver_id}'`)
    }
// res.send(data)
    res.redirect('/profile')
})

router.get('/add_trip',checklogin,async(req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);
    

    var obj={"contact_info":contact_info,"driver_reg_data":driver_reg_data,"social_media":social_media,"islogin":islogin(req),'newspapers':await exe(`select * from newspaper`)}
    res.render('user/home/add_trip.ejs',obj)
})
router.get('/trip_lists',checklogin,async (req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var obj={"social_media":social_media,"driver_reg_data":driver_reg_data, "contact_info":contact_info,'trips':await exe(`
        select *,(select newspaper_name from newspaper where newspaper.newspaper_id=newspaper_trip.newspaper_id) as newspaper_name  from newspaper_trip where driver_id='${req.session.driver_id}'
        `),"islogin":islogin(req)}
    res.render('user/home/trip_lists.ejs',obj)
})
router.get('/trip_info/:id',async(req,res)=>{
    var obj={'trips':await exe(`
        select *,(select newspaper_name from newspaper where newspaper.newspaper_id=newspaper_trip.newspaper_id) as newspaper_name  from newspaper_trip where newspaper_trip_id='${req.params.id}'`),"islogin":islogin(req)}
    console.log(obj)
        res.render('user/home/trip_info.ejs',obj)

})
router.get('/edit_trip_info/:id',async(req,res)=>{
    var obj={'newspapers':await exe(`select * from newspaper`),"trips":await exe(`select * from newspaper_trip where newspaper_trip_id='${req.params.id}'`),"islogin":islogin(req)}
  console.log(obj)
  res.render('user/home/edit_trip_info.ejs',obj)
})
router.post('/update_newspaper_trip',async(req,res)=>{
    var d=req.body;
    var data=await exe(`update newspaper_trip set start_location='${d.start_location}',end_location='${d.end_location}',date='${d.date}',kilometers='${d.kilometers}',driver_name='${d.driver_name}',bike_name='${d.bike_name}',bike_no='${d.bike_no}',newspaper_count='${d.newspaper_count}',driving_expense='${d.driving_expense}',newspaper_id='${d.newspaper_id}' where newspaper_trip_id='${d.newspaper_trip_id}'`)
    console.log(data)
    res.redirect('/trip_lists')
})
router.get('/delete_trip_info/:id',async (req,res)=>{
    var data=await exe(`delete from newspaper_trip where newspaper_trip_id='${req.params.id}'`);
    res.redirect('/trip_lists')
})
router.post('/submit_kyc',async(req,res)=>{
    var d=req.body;
    console.log(req.files)
if(req.files && req.files.idproof){
var file_name1=new Date().getTime()+req.files.idproof.name;
req.files.idproof.mv('public/uploads/'+file_name1);
var sql1=await exe(`update driver_reg_info set idproof='${file_name1}' where driver_id='${d.driver_id}'`)
}
if(req.files && req.files.driver_image){
var file_name2=new Date().getTime()+req.files.driver_image.name;
req.files.driver_image.mv('public/uploads/'+file_name2);
var sql2=await exe(`update driver_reg_info set driver_image='${file_name2}' where driver_id='${d.driver_id}'`)    
}
var sql=`update driver_reg_info set driver_name='${d.driver_name}',driver_mobile='${d.driver_mobile}',driver_email='${d.driver_email}',vehicle_type='${d.vehicle_type}',driver_bikeNo='${d.driver_bikeNo}',driver_licenceNo='${d.driver_licenceNo}',driver_password='${d.driver_password}',driver_confermation='on',driver_dob='${d.driver_dob}',driver_gender='${d.driver_gender}',driver_vehicle='${d.driver_vehicle}',idtype='${d.idtype}',city='${d.city}',state='${d.state}',zipcode='${d.zipcode}',country='${d.country}',address='${d.address}',route_details='${d.route_details}',distribution_areas='${d.distribution_areas}',driver_kyc='complete' where driver_id='${d.driver_id}' `
var data=await exe(sql)
console.log(sql)
// res.send(data)
res.redirect('/profile')
})


router.post('/add_expense',async(req,res)=>{
    // newspaper_trip_id: 14,
    // driver_id: 10,
    // newspaper_id: '2',
    var d=req.body;
    var file_name='';
    if(req.files && req.files.expense_image){
        file_name=new Date().getTime()+req.files.expense_image.name;
        await req.files.expense_image.mv('public/uploads/'+file_name)
    }
    var date=new Date().toISOString()
    // CREATE table driving_expense(driving_expense_id int PRIMARY KEY AUTO_INCREMENT,newspaper_trip_id int,newspaper_id int,driver_id int,expense_for text,expense_amount text,billable_type text,expense_image text)
    var data=await exe(`insert into driving_expense(newspaper_trip_id,newspaper_id,driver_id,expense_for,expense_amount,billable_type,priority,expense_image,expense_date)values('${d.newspaper_trip_id}','${d.newspaper_id}','${req.session.driver_id}','${d.expense_for}','${d.expense_amount}','${d.billable_type}','${d.priority}','${file_name}','${date}')`)
    // res.send(data)
    res.redirect('/expense_lists')
})
router.get('/expense_lists',async(req,res)=>{
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

    var sql=`select de.*, 
                (select np.newspaper_name from newspaper np where np.newspaper_id=de.newspaper_id) newspaper_name,
                nt.driver_name  driver_name ,
                nt.start_location  start_location,
                nt.end_location  end_location 
                from driving_expense de,newspaper_trip nt
                WHERE de.driver_id=nt.newspaper_trip_id`
            var data=await exe(sql)
            // res.send(data)
            // return;
            console.log(data)
            var obj={"contact_info":contact_info, "driver_reg_data":driver_reg_data, "social_media":social_media,"islogin":islogin(req),"expenses":data}
    res.render('user/home/expense_lists.ejs',obj)
})

// print expense 
router.get('/print_expense/:id',async(req,res)=>{
    var data=await exe(`select * from company_info`)
    var sql=await exe(`select * from driving_expense,newspaper_trip,newspaper,driver_reg_info 
        WHERE driving_expense.newspaper_trip_id=newspaper_trip.newspaper_trip_id 
        and driving_expense.newspaper_id=newspaper.newspaper_id
        and driving_expense.driver_id=driver_reg_info.driver_id
        and driving_expense_id='${req.params.id}'`)
    console.log(sql)
    var contact_info = await exe(`SELECT * FROM contact_info`);
    var social_media = await exe(`SELECT * FROM social_media`);
    var driver_reg_data =await exe(`SELECT * FROM driver_reg_info`);

                var obj={"expenses":sql,"islogin":islogin(req),"company_info":data,"contact_info":contact_info,"social_media":social_media, "driver_reg_data":driver_reg_data}
    res.render('user/home/print_expense.ejs',obj)
})
router.post('/save_newsletters',async(req,res)=>{
    var d=req.body;
    var data=await exe(`insert into newsletters(name,email)values('${d.name}','${d.email}')`);
    res.redirect('/')
})
module.exports = router;