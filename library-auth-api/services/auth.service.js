const User=require("../models/user.model");
const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");

exports.registerUser=async(data)=>{
  if (!data || !data.name || !data.email || !data.password) {
    const error = new Error("All fields (name, email, password) are required");
    error.statusCode = 400;
    throw error;
  }

  const userExists=await User.findOne({email:data.email.trim()});
  if(userExists) {
    const error = new Error("Email already exists");
    error.statusCode = 400;
    throw error;
  }

  const hash=await bcrypt.hash(data.password,10);
  const user=new User({
    name:data.name.trim(),
    email:data.email.trim(),
    password:hash
  });
  await user.save();
  return { success:true, message:"User Registered Successfully" };
};

exports.loginUser=async(data)=>{
  if (!data || !data.email || !data.password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user=await User.findOne({ email:data.email.trim() });
  if(!user) {
    const error = new Error("Invalid Email");
    error.statusCode = 400;
    throw error;
  }

  const isMatch=await bcrypt.compare(data.password,user.password);
  if(!isMatch) {
    const error = new Error("Invalid Password");
    error.statusCode = 400;
    throw error;
  }

  const token=jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn:"1d"});
  return { success:true, token };
};