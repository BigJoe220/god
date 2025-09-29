const userModel = require('../Models/userModels')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { signUpTemplate, verificationTemplate, resetPasswordTemplate } = require('../utils/emailTemplate')
const emailSender = require('../middlewares/nodemailer')
exports.signUp = async (req,res)=>{

  try {
    const{firstname,lastname,password,email} = req.body

    const userExists = await userModel.findOne({email:email.toLowerCase()});
    if (userExists) {
      return res.status(400).json({
        message:'user already exists'
      })
    }
    //encyprt user password
    const saltedRounds = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password,saltedRounds)


    const user = new userModel({
      firstname,
      lastname,
      email:email.toLowerCase(),
      password:hashedPassword
    });


    await user.save()

  //generate a token for the user
    const token = jwt.sign({
      id:user._id,
      email:user.email
    },process.env.JWT_SECRET,{expiresIn: '1h'});

    const link = `${req.protocol}://${req.get('host')}/user/verify/${token}`
    console.log('link:',link);
    
//Email option for sending email
    const emailOption = {
      email:user.email,
      subject:"Graduation Note",
      html:signUpTemplate(link,user.firstname)
    }
// send the email to the user
    await emailSender(emailOption);

    res.status(201).json({
      message:'signUp successfully',
      data:user
    })

  } catch (error) {
    res.status(500).json({
      message:error.message
    })
  }
}

exports.verifyuser = async (req,res)=>{
  try {
    const {token} = req.params
    if (!token) {
      return res.status(400).json({
        message:'Token not found'
      })
    }
     const decoded = jwt.verify(token,process.env.JWT_SECRET)
     const user = await userModel.findById(decoded.id)
     if (!user) {
       return res.status(400).json({
        messsage:'user not found'
       })
     }
      if (user.isVerified) {
        return res.status(400).json({
          message: 'user already verified, please proceed to login'
        })
      }

     user.isVerified = true 
       await user.save()
     res.status(200).json({
      message:'user verified successfully'
     }) 
  } catch (error) {
    if (error.message === jwt.expired) {
      return res.status(500).json({
        message:'session expired, please resend verification.'
      })
    }


    res.status(500).json({
      message:error.message
    })
  }
}

exports.resendVerification = async (req,res)=>{

  try {
    const {email} = req.body;
    const user = await userModel.findOne({email:email.toLowerCase()})
    if (!user) {
      return res.status(404).json({
        message:'user not found'
      })
      
    }
    if (user.isVerified) {
        return res.status(400).json({
          message: 'user already verified, please proceed to login'
        })
      }
      // Generate a new token
    const token = jwt.sign({
      email:user.email,
      id:user._id
    },process.env.JWT_SECRET,{expiresIn: '30mins'})

    const link = `${req.protocol}://${req.get('host')}/user/verify/${token}`
    const options = {
      email:user.email,
      subject:'Verification Email',
      html:verificationTemplate(link,user.firstname)
    }
    await emailSender(options)
    res.status(200).json({
      message:'verification email sent successfully please check your email to verify.'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}
exports.login = async (req,res)=>{

  try {
    const {email,password} = req.body;
    const user = await userModel.findOne({email:email.toLowerCase()})
    if (!user) {
      return res.status(404).json({
        message:'user not found'
      })
    }
    
    const passwordCorrect = await bcrypt.compare(password, user.password)
    if(passwordCorrect === false){
        return res.status(400).json({
            message: 'Incorrect password'
        })
    }
    if (user.isVerified ){
        return res.status(401).json({
            message: 'User not verified check your email for verification link'
        })
    }
const token = jwt.sign({
    email: user.email,
    id: user._id
},process.env.JWT_SECRET,{expiresIn: '1hr'})

res.status(200).json({
    message: 'Login successful',
    data: user,
    token
})
  } catch (error) {
    res.status(500).json({
      message:error.message
    })
  }
}
exports.forgotPassword = async(req,res)=>{
 try{
    const {email} = req.body;
    const user = await userModel.findOne({email:email.toLowerCase()});
    if(!user){
        return res.status(400).json({
            message: 'User not found'
        })
    }
    const token = jwt.sign({
        email: user.email,
        id: user._id,
    },process.env.JWT_SECRET,{expiresIn: '10mins'});
    const link = `${req.protocol}://${req.get('host')}/user/reset/password/${token}`

const options = {
    email: user.email,
    subject: 'Reset Password',
    html: resetPasswordTemplate(link,user.firstname)
}
await emailSender(options)

res.status(200).json({
    message: 'Reset password request is successful'
})

 }catch(error){
    res.status(500).json({
        messsage:error.message
    })
 }
}

exports.resetPassword = async(req,res)=>{
    try{
        const {token} = req.params;

     const {newPassword, confirmPassword} = req.body;
     if(newPassword !== confirmPassword){
        return res.status(400).json({
            message: 'Password does not match'
        })
     }
     const decoded = jwt.verify(token,process.env.JWT_SECRET);
     const user = await userModel.findById(decoded.id)
     if(!user){
        res.status(400).json({
            message: 'User not found'
        })
     }
user.password = newPassword;
await user.save();
res.status(200).json({
    message: 'password reset successfully'
})

    }catch(error){
        if(error instanceof jwt.TokenExpiredError){
            return res.status(400).json({
                message: 'Link expired, please request a new link'
            })
        }
        res.status(500).json({
            message: error.message
        })
    }
}
exports.getAll = async (req,res)=>{

  try {
    const user = await userModel.find()

    res.status(200).json({
      message:`All users in the database and the total is:${user.length}`,
      data: user
    })
  } catch (error) {
     res.status(500).json({
      message:error.message
    })
  }
}
exports.changePassword = async (req,res)=>{

  try {
    // Get users ID 
    const userId = req.user.id;
    const {oldPassword,newPassword,confirmPassword} = req.body;
    const user = await userModel.findById(userId)
    if (!user) {
      return res.status(404).json({
        message:'user not found'
      })
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message:'password is not correct'
      })
    }
    const passwordCorrect = await bcrypt.compare(oldPassword,user.password)
    if (!passwordCorrect) {
      return res.status(400).json({
        message:'Old password Incorrect'
      })
    }
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(newPassword,salt)


    user.password = hashedPassword
    await user.save()

    res.status(200).json({
      message:'password changed successfuly'
    })
  } catch (error) {
     res.status(500).json({
      message:error.message
    })
  }
}