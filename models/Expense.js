//Import Moongose
const mongoose =  require("mongoose");

//Create Schema
const expenseSchema = new mongoose.Schema({
    amount:{
        type:Number,
        required:true
    },

    description: {
        type:String,
        required:false
    },

    paidBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    participants : [
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        }
    ],

    splitType: {
        type:String,
        default:"equal"
    }
},

{ 
    timestamps : true
}
);


// Creating Model
const Expense = mongoose.model("Expense",expenseSchema)

//Export Model
module.exports=Expense;