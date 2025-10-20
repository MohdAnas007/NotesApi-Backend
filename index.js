require('dotenv').config()
const express=require('express');
const app=express();

const PORT=3000;
// Body parser middleware
app.use(express.json()); // to parse JSON data sent in request body
app.use(express.urlencoded({ extended: true })); // to parse form data
// connection
const mongoose=require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/NotesApi')
.then(()=>{console.log("MongoDb connected")})
.catch((err)=>console.log(err))
;



// creating schema

const NotesSchema = new mongoose.Schema({

    Title:{
        type:String,
        require:true,
    },
    Name:{
        type:String,
        required:true,
    },
    Id:{
        type:Number,
        require:true,
        unique:true,
    },
    Content:{
        type:String,
        require:true,
    },
    NoteNo:{
        type:Number,
        require:false,
    }
},{timestamps:true});


// creating model 

const model=mongoose.model('note',NotesSchema);

// Insering document
app.post('/notes',async(req,res)=>{
    const body=req.body;
    // console.log(body.title);
    // console.log(body.name);
    // console.log(body.id);
    // console.log(body.content)
    if(!body.title || !body.name || !body.content || !body.id)
           return  res.status(400).send(`All fields are required !`);
    try{
    const ExistingNoteNumber=await model.countDocuments();
    console.log(ExistingNoteNumber);
    const newNote=await model.create({
            Title:body.title,
            Name:body.name,
            Id:body.id,
            Content:body.content,
            NoteNo:ExistingNoteNumber+1,
        })


        res.status(201).json({
            Message:"notes cteated successfully ",
            note:newNote,
        })
    }
    catch(err){
        if(err.code===11000){
               return res.status(400).json({
                message: "Duplicate value error: a note with the same Title or Id already exists!"
            });
        }

       res.status(500).json({
            message: "Internal server error",
            error: err.message
        });

    }
   

})


// retrieving data by id no 
app.get('/all',async(req,res)=>{
    try{
        const notes=await model.find();
        return res.status(200).send(notes);

    }
    catch(err){
        console.log("hello");
        return res.status(500).send(err);
    }


})
app.get('/:id',async(req,res)=>{
   const idNo=req.params.id;
   console.log(idNo);
//    return res.send("Id printed");
    const entries=await model.countDocuments();
    if(entries<idNo){
        return res.status(201).json({message:"note is not present"});
    }
    else{
        try{
            const note =await model.findOne({NoteNo:idNo});
            if(note)
           {  
            return res.json(note);}
            return res.status(404).json({
                message:"note not found",
            })
        }
        catch(err){
            return res.status(500).json({message:"An error occured"});
    
        }

    }




})

app.patch('/:id',async(req,res)=>{
    const idNo=req.params.id;

    const note=await model.findOne({NoteNo:idNo});
    if(!note){
        return res.status(404).json({message:"Entry not found"});
    }
    const body = req.body;
    if(body.content){
        note.Content=body.content;
        await note.save();
    }
  
   return res.status(201).json({
    message:"content updated successfully",
    UpdatedNote:note,
   })


})


app.delete('/:id',async(req,res)=>{
    const idNo=req.params.id;
    try{
        
        const deletedone=await model.findOneAndDelete({NoteNo:idNo});
        if(deletedone){
        return res.status(201).json({message:"Note successfully deleted"});

        }
        return res.status(404).json({
            message:"Note not found",
        })
    }
    catch(err){
            res.status(500).json({
            message: "An error occurred while deleting the note",
            error: err.message
    });
    }

})



app.listen(process.env.PORT,()=>{console.log(`App started at port no ${PORT}`);});
