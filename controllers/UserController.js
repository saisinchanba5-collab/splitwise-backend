//Import User Model
const User = require("../models/User");

//Create User Controller
const createUser = async(req,res) => {
    try{
        //Get data from request body
        const { name,email } = req.body;

        //check both fields are available
        if(!name || !email) {
            //400 = Bad Request (user sent incomplete data)
            return res.status(400).json({
            message: "Please provide both name and email"
            });
        }

        //Create new User
        const existingUser = await User.findOne({ email:email });

        if(existingUser){
            return res.status(409).json({
                message:"A user with ths email already exists"
            });
        }

        const newUser = await User.create({ name,email });


         //Send Response
        return res.status(201).json({
            message:"User created successfully",
            user : newUser
        });

      
    }catch (error) {
        console.error("Error in createUser: ",error.message);

        //500 = Internal Server Error (something broke on our side)
         return res.status(500).json({
            message:"Server error",
            error:error.message
        });
    }
};

// ADD THIS NEW FUNCTION above the exports
const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// REPLACE the old module.exports with this
module.exports = { createUser, getUsers };