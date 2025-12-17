import express from "express";
import http from "http";
import cors from "cors";
import {Server} from "socket.io";
import "dotenv/config";
import initSocket from "./chat_socket.js";
const port=8000;

const app=express();
const server = http.createServer(app);

const io=new Server(server,{
    cors:{
        origin:"*",
        methods:["POST","GET"],
        credentials:true,
    }
});
initSocket(io);
const TRUSTED_ORIGINS=(process.env.TRUSTED_ORIGINS || "").split(',').map(s=>s.trim()).filter(Boolean);
function isTrusted(origin){
    return origin && TRUSTED_ORIGINS.includes(origin);
}
const protectedMethod=['POST','GET','DELETE'];
const dynamicCors=(req,callback)=>{
    const origin=req.header('origin');
    const method=req.method.toUpperCase();
    if(method==="OPTIONS"){
        return callback(null,{origin:true});
    }
    const path=req.path;
    const methodIsSensitive=protectedMethod.includes(method);
    if(!methodIsSensitive){
        return callback(null,{origin:true});
    }
    if(isTrusted(origin)){
        return callback(null,{
            origin,
            credentials:true,
            methods:["GET","POST","DELETE","HEAD","PATCH","PUT"],
            allowedHeaders:["Content-Type","Authorization"],
        });
    }
    return callback(new Error("Not allowed by CORS"));
}
app.use(cors(dynamicCors));
app.get('/',(req,res)=>{
    console.log("hello world");
})
server.listen(port,()=>{
    console.log('Server is running on port',port);
})