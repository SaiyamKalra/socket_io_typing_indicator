const initSocket=(io)=>{
    io.on("connection",(socket)=>{
        console.log("User connected ",socket.id);
        socket.on("message",(message)=>{
            console.log("Message",message);
            socket.broadcast.emit("receieve-message",message);
        })
        socket.on("typing-server",(typing)=>{
            console.log("User is typing",socket.id);
            socket.broadcast.emit("typing-client",typing);
        })
    })
}

export default initSocket;