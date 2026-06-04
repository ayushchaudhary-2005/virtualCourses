import jwt from "jsonwebtoken"
const isAuth = async (req,res,next) => {
    try{
        let {token} = req.cookies;
        if(!token){
            return res.status(400).json({message:"Invalid token"});
        }
        let verifyToken= await jwt.verify(token,process.env.JWT_SECRETKEY);
        if(!verifyToken){
            return res.status(400).json({message:"Invalid cookies"});
        }
        req.userId = verifyToken.userId;
        next();
    }
    catch(err){
        return res.status(400).json({message:"error"});
    }

}
export default isAuth;