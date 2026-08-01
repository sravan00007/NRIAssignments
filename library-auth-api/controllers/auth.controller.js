const authService=require("../services/auth.service");

exports.register=async(req,res)=>{
  try{
    const result=await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch(error){
    res.status(error.statusCode || 400).json({
      success:false,
      message:error.message
    });
  }
};

exports.login=async(req,res)=>{
  try{
    const result=await authService.loginUser(req.body);
    res.status(200).json(result);
  } catch(error){
    res.status(error.statusCode || 400).json({
      success:false,
      message:error.message
    });
  }
};