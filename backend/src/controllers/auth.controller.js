const bcrypt=require('bcryptjs')
const prisma=require('../lib/prisma')
const jwt = require('jsonwebtoken')

exports.register=async(req,res)=>{
    try{
        const {email,password}=req.body
        // check if user already exists
        const existingUser=await prisma.user.findUnique({where:{email}})
        if(existingUser){
            return res.status(400).json({message:'User already exists'})
        }
        // hash the password
        const hashedPassword=await bcrypt.hash(password, 10)
        // create the user
        const user=await prisma.user.create({
            data:{
                email,
                password:hashedPassword
            }
        })

        res.status(201).json({
            message:'User created successfully', 
            user:{email:user.email, id:user.id}
        })
    }
    catch(error){
        console.error(error)
        res.status(500).json({message:'Server error'})
    }
}

exports.login=async(req,res)=>{
    try{
        const {email,password}=req.body
        // check if user exists
        const existingUser=await prisma.user.findUnique({where:{email}})
        if(!existingUser){
            return res.status(400).json({message:'Invalid credentials'})
        }
        // check if password is correct
        const isMatch=await bcrypt.compare(password, existingUser.password)
        if(!isMatch){
            return res.status(400).json({message:'Invalid credentials'})
        }
        // generate a JWT token
        const token=jwt.sign({id:existingUser.id, email:existingUser.email}, process.env.JWT_SECRET, {expiresIn:'7d'})

        res.status(200).json({
            message:'Login successful',
            user:{email:existingUser.email, id:existingUser.id},
            token
        })
    }
    catch(error){
        console.error(error)
        res.status(500).json({message:'Server error'})
    }
}

exports.profile=async(req,res)=>{
    try{
        const user=await prisma.user.findUnique({where:{id:req.user.id}, select:{email:true, id:true}})
        if(!user){
            return res.status(404).json({message:'User not found'})
        }
        res.status(200).json({user})
    }
    catch(error){
        console.error(error)
        res.status(500).json({message:'Server error'})
    }   
}