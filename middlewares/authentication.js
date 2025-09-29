const jwt = require('jsonwebtoken');
const userModels = require('../Models/userModels');
exports.authenticate = async(req, res, next)=> {
    try{
     const auth = req.headers.authentication
     const token = auth.split(' ')[1]
   const decoded = jwt.verify(token, process.env.JWT_SECRET);

   const user = await userModels.findById(decoded.id)
   if(!user){
    return res.status(404).json({
        message: 'Authentication failed: User not found'
    })
   }
   req.user = decoded;

   next()
    }catch(error){
        if (error instanceof jwt.JsonWebTokenError){
            return res.status(500).json({
                message: 'Session expired, please login to continue'
            })
        }
        res.status(500).json({
            message: error.message
        })
    }
}