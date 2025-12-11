const mongoose=require('mongoose');

async function connectToDB(){
    try{
        if (!process.env.MONGO_URI) {
            console.error('MongoDB connection error: MONGO_URI is not set.\n- Create a `.env` file (copy `.env.example`) or set the MONGO_URI environment variable.\n- Example: mongodb+srv://user:password@cluster0.mongodb.net/project-drive?retryWrites=true&w=majority');
            process.exit(1);
        }

        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to DB');
    } catch(err){
        console.error('MongoDB connection error:', err);
        process.exit(1);
    }
}

module.exports=connectToDB;