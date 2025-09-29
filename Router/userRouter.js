const { verify } = require('jsonwebtoken')
const { signUp, verifyuser, resendVerification, login, forgotPassword, resetPassword, changePassword, getAll } = require('../controller/userController')
const { signUpValidator, loginValidator } = require('../middlewares/validator')
const { authenticate } = require('../middlewares/authentication')

 const  router  = require('express').Router()

 router.post('/user',signUpValidator,signUp)

router.get('/user/verify/:token',verifyuser)

router.post('/user/resend-Verification',resendVerification)

router.post('/user/login',loginValidator ,login)

router.post('/user/forgot/password', forgotPassword)

router.post('/user/reset/password/:token', resetPassword)

router.post('/user/change/password/:token', changePassword)

router.get('/user/',authenticate , getAll)

 module.exports  = router