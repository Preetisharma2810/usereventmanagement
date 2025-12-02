const mongoose = require('mongoose');
const user = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    email : {
        type : String ,
        required : true
    },
    password : {
        type : String,
        required : true
    },
    rollno : {
        type : String,
        required : true
    }
});
const userSchema = mongoose.model('userSchema',user);
module.exports = userSchema;
