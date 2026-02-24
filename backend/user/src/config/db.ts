import mongoose from 'mongoose';

const connectDb = async()=>{
    const url = process.env.MONGO_URL;

    if(!url){
        throw new Error("MONGO_URL is not defined in environment variables");
        
    }
    try{
    await mongoose.connect(url, {
    dbName: "Chatmircroserviceapp",
    });
    console.log("Connected to mongoDb");

    }catch(error) {
        console.error("Failed to connect to MongoDb", error)
        process.exit(1);
    }
};
export default connectDb;