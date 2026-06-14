const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    categoryName:{
        type:String,
        required:true,
        unique:true
    },
    categoryImages:[
        {
            type:String,
            required:true
        },
    ],
    description:{
        type:String,
    },
    isDeleted:{
        type:Boolean,
        default:false
    }
},{timestamps:true});

module.exports = mongoose.model('Category', categorySchema);