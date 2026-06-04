import jwt from "jsonwebtoken"

const generateToken =  async (id) => {
    try{
        let token = await jwt.sign({userId:id},process.env.JWT_SECRETKEY,{expiresIn:"7d"});
        return token;

    }
    catch(error){
        console.log("Error is:"+error);

    }

}
export default generateToken;