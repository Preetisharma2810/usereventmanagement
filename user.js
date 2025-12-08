const express = require('express');
const path = require('path');
const port = 9002;
const db = require('./config/mongoose');
const user = require('./models/user');
const events = require('./models/events');
const app = express();
const cookieParser = require("cookie-parser");
app.use(cookieParser());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname,'views'));
app.use(express.urlencoded());
app.use(express.static('assets'));

var userId = [] // name , email , password
var eventList = [ // name , date , time , venue , coordinator , duration 
    {
        name : "cultural night",
        date : "13-7-2025",
        time : "12:40 PM",
        venue : "vsb",
        coordinator : "priusha mam",
        duration : "4 hrs"
    },
    {
        name : "sufi night",
        date   : "20-7-2025",
        time : "03:10 PM",
        venue  : "aruna asif ali hall",
        coordinator : "rashmi pandhey",
        duration : "3 hrs"
    },
    {
        name  : "ramayan act",
        date  : "25-7-2025",
        time : "11:00 PM",
        venue  : "naad",
        coordinator : "rakhi arora",
        duration : "5 hrs"
    },
    {
        name  : "speech competition",
        date  : "7-08-2025",
        time : "11:00 PM",
        venue : "java lab",
        coordinator : "neha sharma",
        duration : "2 hrs"
    }
]
app.get('/signup',function(req , res){
    if(req.cookies.userId){
        return res.redirect('/eventlist');
    }
    return res.render('signup', {
        title : "SIGNUP"
    });
});
app.post('/signup', function(req , res){
    let createUser = { name : req.body.name,
        rollno : req.body.rollno ,
        email : req.body.email ,
        password : req.body.password
    }
    user.create(createUser)
    .then((user) => {
        console.log('user creating', user);
        return res.redirect('/login');
    }).catch((error) => {
        console.error('error creating user',error);
        return res.redirect('/signup');
    });
});
app.post('/login',function (req , res){
    user.find({email : req.body.email})
    .then((user) => {
      // print password for user from db
        //console.log(user);
        if(user.length>0){
            if(user[0].password==req.body.password){
                    res.cookie("userId", user[0]._id.toString(), {
                httpOnly: true,
                secure: false, // true if HTTPS
                maxAge: 24 * 60 * 60 * 1000 // 1 day
              });
                console.log('loggedin successfully ',user);
            return res.redirect('/eventlist');
            }
            else{
                console.log('invalid password');
                return res.redirect('/login');
            }
        }
        else {
                console.log('user not found'); // user not found
                return res.redirect('/login');
            }
        }).catch((error) => {
            console.error('error in login', error);
            return res.redirect('/login');
        });
    });
app.get('/login',function(req , res){
    if(req.cookies.userId){
        return res.redirect('/eventlist');
    }
    return res.render('login', {
        title : "LOGIN"
    });
});
app.get('/eventlist',function(req , res){
    if(!req.cookies.userId){
        return res.redirect('/login');
    }
    events.find()
    .then((list) => {
        console.log(list);
        return res.render('eventlist',{
        title :"EVENTLIST",
        Event_List : list
    });
}).catch((error) => {
    console.error('error gettting list',error);
    return res.redirect('/eventlist');
});
});
app.get('/profile',function (req , res){
     if(!req.cookies.userId){
        return res.redirect('/login');
    }
    user.find({_id : req.cookies.userId})
    .populate('participantedIn','name venue date')
    .exec()
    .then((user_id) => {
        console.log(user_id);
        return res.render('profile', {
            title : "PR0FILE",
            userId : user_id[0]
        });
    }).catch((error) => {
        console.error('error getting profile',error);
        return res.redirect('/eventlist');
    });

       /*let name = req.query.name;
       console.log(name);
       let userIndex = userId.findIndex(profile => profile.name == name);
       let namePass = userId[userIndex];
         return res.render('profile',{
           title : "MYPROFILE",
          USER_ID : namePass
          });*/
});
app.get('/viewdetails', function(req , res){
    if(!req.cookies.userId){
        return res.redirect('/login');
    }
      let id = req.query.id;
    console.log(id);
    events.find({_id : req.query.id})
    .then((detail) => {
        console.log(detail);
        return res.render('viewdetails', {
            title : "ViewDetails" ,
            Event_List : detail[0]
        });
    }).catch((error) => {
        console.error('error getting detail');
        return res.redirect('/eventlist');
    });
});
app.get('/eventregister', function(req , res){
    if(!req.cookies.userId){
      return res.redirect('/login');
    }
    console.log(req.query.id);
     events.findByIdAndUpdate(req.query.id , { $push : {participants : req.cookies.userId}})
     .then((updateEvent) => {
        console.log(updateEvent);
     }).catch((error) => {
       console.error('error getting push userId',error);
   });
   user.findByIdAndUpdate(req.cookies.userId ,{$push : {participantedIn : req.query.id }})
   .then((updatedUser) => {
    console.log(updatedUser);
    return res. redirect('/eventlist');
    }).catch((error) => {
        console.error('error getting push updatedUser',error);
        return res.redirect('/eventlist');
        });
});

/*app.get('/eventregister',function(req , res){
    // eventid + userid findbyeventid[attendee.push(userid)]
     if(!req.cookies.userId){
        return res.redirect('/login');
    }
    user.find()
    .then()
     let event = req.query.event;
    let eventIndex =  eventList.findIndex( program => program.event == event); 
    let eventPass = eventList[eventIndex];
    return res.render('eventregister',{
        title : "EVENTREGISTER",
         Event_List : eventPass 
    });
});*/
app.get('/logout',function (req , res) {
    res.clearCookie("userId");
    return res.redirect('/login');
    
});
app.listen(port , function (err){
    if(err){
        console.log('error in running the server', err);
    }
    console.log('express is running on port',port);
});