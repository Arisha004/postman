const Category = require('../models/Category.model');
const {tokenGenerator} = require('../utils/generator');
const User = require('../models/User.model');
const {handlers} = require('../utils/handler');
const bcrypt = require('bcrypt');

class categoryService {

async createProfile(req, res) {
  try {
    let {
      firstName,
      lastName,
      email,
      password,
      dialCode,
      phoneNumber,
      role,
      sellerType,
      deviceToken
    } = req.body;

    if (!dialCode.includes('+')) {
      dialCode = `+${dialCode}`;
    }

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return handlers.response.failed({
        res,
        message: "Please provide all required fields"
      });
    }

    // Profile Picture
    let profilePicture = null;

    if (
      req.files &&
      req.files.profilePicture &&
      req.files.profilePicture.length > 0
    ) {
      profilePicture = req.files.profilePicture[0].path;
    }

    // Address parsing
    let address = null;

    if (req.body.location) {
      try {
        address = JSON.parse(req.body.location);
      } catch {
        return handlers.response.failed({
          res,
          message: "Invalid address format"
        });
      }
    }

    // Password validation
    if (password && password.length < 8) {
      return handlers.response.failed({
        res,
        message: "Password must be at least 8 characters long"
      });
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\-])[A-Za-z\d@$!%*?&\-]{8,}$/;

    if (!passwordRegex.test(password)) {
      return handlers.response.failed({
        res,
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number and special character"
      });
    }

    // Phone validation
    if (phoneNumber.length < 10) {
      return handlers.response.failed({
        res,
        message: "The phone number must be at least 10 digits"
      });
    }

    // Password hash
    const passwordHash = await bcrypt.hash(password, 10);

    let otp = "123456";



    // Create user
    const newUser = new User({
      firstName,
      lastName,
      email,
      password: passwordHash,
      dialCode,
      phoneNumber,
      role,
      profilePicture,
      address,
      otp,
      isProfileComplete: true,
      sellerType,
      deviceToken
    });

    await newUser.save();

   let token = await tokenGenerator({
  userId: newUser._id,
  role: newUser.role
});


    return handlers.response.success({
      res,
      message: "Otp Verification Code has been sent to your email",
      data: {
        user: newUser,
        token
      }
    });

  } catch (error) {
    console.error(error);

    return handlers.response.error({
      res,
      message: "Failed to create profile",
      data: error.message
    });
  }
}

// async login(req, res){
//     try {
//         const {email, password , dialCode, phoneNumber, deviceToken,role} = req.body;

//         if(phoneNumber){

//             if(phoneNumber.length <11){
//                 return handlers.response.failed({
//                     res,
//                     message:"The phone number must be at least 11 digits"
//                 })
//                 }

//             const user = await User.findOne({dialCode, phoneNumber});


            
//             if(!user){
//                 return handlers.response.failed({
//                     res,
//                     message:"User not found"
//                 })
//             }

//             if(user.role !== role){
//                 return handlers.response.failed({
//                     res,
//                     message:`You are not allowed to login as ${role}`
//                 })
//             }

//             if(deviceToken){
//                 user.deviceToken = deviceToken;
//                 await user.save();
//             }

//             let token = await tokenGenerator({userId:user._id, role:user.role});
            
//             return handlers.response.success({
//                 res,
//                 message:"Login successful",
//                 data:{
//                     user,
//                     token
//                 }
//             })
//         }

//         if(!email || !password){
//             return handlers.response.failed({
//                 res,
//                 message:"Please provide email and password"
//             })
//         }
        

//         const user = await User.findOne({email});

//         if(user && user.isDeleted){
//             return handlers.response.failed({
//                 res,
//                 message:"This account has been deleted"
//             })
//         }
//             if(user && user.isSuspended){
//                 return handlers.response.failed({
//                     res,
//                     message:`Your Account has been suspended, please contact support for more information`
//                 })
//             }

//         if(user && user.role !== role){
//             return handlers.response.failed({
//                 res,
//                 message:`You are not allowed to login as ${role}`
//             })
//         }

//         if(user && deviceToken){
//             user.deviceToken = deviceToken;
//             await user.save();
//         }

//         if(!user){
//             return handlers.response.failed({
//                 res,
//                 message:"User not found"
//             })
//         }

//         if(user.role === 'owner' && !user.isAdminApproved){
//             return handlers.response.failed({
//                 res,
//                 message:"Your account is pending admin approval, please wait for approval before logging in"
//             })
//         }

//         // const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&\-])[A-Za-z\d@$!%*?&\-]{8,}$/;
//         // if(!passwordRegex.test(password)){
//         //     return handlers.response.failed({
//         //         res,
//         //         message:"Password must be at least 8 characters long and include uppercase, lowercase, number and special character"
//         //     })
//         // }

//         const isMatch = await bcrypt.compare(password, user.password);

//         if(!isMatch){
//             return handlers.response.failed({
//                 res,
//                 message:"Invalid Password"
//             })
//         }

//         let token = await tokenGenerator({userId:user._id, role:user.role});

//         if(role === 'realtor' && !user.stripeCustomerId){
//             const customer = await stripe.customers.create({
//                 email: user.email,
//                 name: `${user.firstName} ${user.lastName}`,
//             })
//             user.stripeCustomerId = customer.id;
//             await user.save();

//         }
        
//         return handlers.response.success({
//             res,
//             message:"Login successful",
//             data:{
//                 user,
//                 token
//             }
//         })
//     } catch (error) {
//         return handlers.response.error({
//             res,
//             message:"Failed to login",
//             data:error.message
//         })
//     }
// }
    async createCategory(req, res){
    try {
        const {categoryName, description} = req.body;

        if(!categoryName || !description){
            return handlers.response.failed({
                res,
                message: "Category name and description are required"
            })
        }

        const existingCategory = await Category.findOne({ categoryName: categoryName, isDeleted: false });

        if(existingCategory){
            return handlers.response.failed({
                res,
                message: "Category with the same name already exists"
            })
        }


        let categoryImages = [];
        if(req.files && req.files.categoryImages){
            
             categoryImages  = req.files.categoryImages.map(file => file.path);
        }

        const newCategory = new Category({
            categoryName,
            description,
            categoryImages
        });

        await newCategory.save();

        return handlers.response.success({
            res,
            message: "Category created successfully.",
            data: newCategory
        });

    } catch (error) {
        return handlers.response.error({
            res,
            message: `Error creating category: ${error.message}`
        })
    }
}

async getCategories(req, res){
    try {
        const categories = await Category.find({ isDeleted: false });

        if(categories.length === 0){
            return handlers.response.failed({
                res,
                message: "No categories found"
            })
        }

        return handlers.response.success({
            res,
            message: "Categories retrieved successfully.",
            data: categories
        })
    } catch (error) {
        return handlers.response.error({
            res,
            message: `Error retrieving categories: ${error.message}`
        })
    }
}

async editCategory(req, res){
    try {
        const categoryId = req.params.id;
        const { categoryName, description } = req.body;

        if(!categoryId){
            return handlers.response.failed({
                res,
                message: "categoryId is required"
            })
        }

        const category = await Category.findById(categoryId);

        if(!category){
            return handlers.response.failed({
                res,
                message: "Category not found"
            })
        }

        if(categoryName){
            category.categoryName = categoryName;
        }

        if(description){
            category.description = description;
        }

        if(req.files && req.files.categoryImages){
            const categoryImages = req.files.categoryImages.map(file => file.location);
            category.categoryImages = categoryImages;
        }

        await category.save();

        return handlers.response.success({
            res,
            message: "Category updated successfully.",
            data: category
        });
    } catch (error) {
        return handlers.response.error({
            res,
            message: `Error editing category: ${error.message}`
        })
    }
}


async deleteCategory(req, res){
    try {
        const categoryId = req.params.id;

        if(!categoryId){
            return handlers.response.failed({
                res,
                message: "categoryId is required"
            })
        }

        const category = await Category.findById(categoryId);

        if(!category){
            return handlers.response.failed({
                res,
                message: "Category not found"
            })
        }

        category.isDeleted = true;
        await category.save();

        return handlers.response.success({
            res,
            message: "Category deleted successfully.",
            data: category
        });
    } catch (error) {
        return handlers.response.error({
            res,
            message: `Error deleting category: ${error.message}`
        })
    }
}

async getCategoryById(req, res){
    try {
        const categoryId = req.params.categoryId;

        if(!categoryId){
            return handlers.response.failed({
                res,
                message: "categoryId is required"
            })
        }

        const category = await Category.findOne({ _id: categoryId, isDeleted: false });

        if(!category){
            return handlers.response.failed({
                res,
                message: "Category not found"
            })
        }

        return handlers.response.success({
            res,
            message: "Category retrieved successfully.",
            data: category
        });
    } catch (error) {
        return handlers.response.error({
            res,
            message: `Error retrieving category: ${error.message}`
        })
    }   
}
}
module.exports = new categoryService();