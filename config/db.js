const mongoose=require('mongoose');

async function connectToDB(){
    try{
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