const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstName:{
        type:String,
        // required:true
    },
    lastName:{
        type:String,
        // required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        // required:true
    },
    dialCode:{
        type:String,
    },
    phoneNumber:{
        type:String,
    },
    role:{
        type:String,
        enum:["admin","user","realtor",'owner'],
        // default:"user"
    },
          address:{
          type: {
          type: String,
          enum: ["Point"],
          default: "Point"
        },
        coordinates: {
          type: [Number],
        },
        address: {
          type: String
        }
      },
      profilePicture:{
        type:String,
      },
      otp:{
        type:String,
      },
      isProfileComplete:{
        type:Boolean,
        default:false
      },
      isDeleted:{
        type:Boolean,
        default:false
      },
      isVerified:{
        type:Boolean,
        default:false
      },
      reason:{
        type:String,
      },
      notificationsEnabled:{
        type:Boolean,
        default:true
      },
      sellerType:{
        type:String,
        enum:["individual","business"],
      },
      products:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:'Product',
        }
      ],
      isAdminApproved:{
        type:Boolean,
        default:false
      },
      listingType:{
        type:String,
        enum:['exclusive','non-exclusive'],
      },
      authProvider: {
        type: String,
        enum: ["email", "google", "facebook"],
        default: "email",
      },
      firebaseUid:{
        type:String,
      },
      deviceToken:{
        type:String,
        default:null
      },
      stripeCustomerId:{
        type:String,
      },
      paymentMethodId:{
        type:String,
      },
      isSuspended:{
        type:Boolean,
        default:false
      }
      
            

},{timestamps:true});


module.exports = mongoose.model("User",userSchema);