const { verify } = require('jsonwebtoken')
const { signUp, verifyuser, resendVerification, login, forgotPassword, resetPassword, changePassword } = require('../controller/userController')

 const  router  = require('express').Router()

 router.post('/user',signUp)

router.get('/user/verify/:token',verifyuser)

router.post('/user/resend-Verification',resendVerification)

router.post('/user/login',login)

router.post('/user/forgot/password', forgotPassword)

router.post('/user/reset/password/:token', resetPassword)

router.post('/user/change/password/:token', changePassword)


 module.exports  = router