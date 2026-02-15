// libraray included in project
import express from "express";
import { Server } from "socket.io";
import http from "http";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
// configure .env file
dotenv.config();
const app = express();


// file configuration path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



// middleware for json and body r
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// server 
const server = http.createServer(app);
const io = new Server(server); // socket server

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html')); ``
});



class User {
    // constructor create a user object with its number name and take acces of contacts
    constructor(userName, phone) {
        this.phone = phone;
        this.name = userName;
        // this.contact=contacts;
    }
    connect(socketid) {
        this.socketId = socketid;
        this.status = 'online';

    }
    disconnect(socketID, phone) {
        this.socketID = null;
        this.status = 'ofline';
    }

    // privateChat(toMobile,msg){  
    sendMyInfo() {
        return { name: this.name, phone: this.phone, SocketId: this?.socketID };
    }
}

const users = [];


function chk(str) {
    if (str != null && str != undefined && str != '' && str != " ") {
        return true;
    } else {
        return false;
    }
}

function AuthUser(name, phone, pass) {
    if (chk(name) && chk(phone)) {
        if (pass == process.env.ENTRY_PASSWORD) {
            return true;
        }
    }
}

io.on("connection", async (socket) => {
    console.log(`Socket try to enter with socked id :${socket.id}`);
    const { name, phone, pass } = socket.handshake.auth;
    if (AuthUser(name, phone, pass)) {
        const newUser = new User(socket.name, socket.phone);
        users[socket.phone] = socket.id;
        newUser.connect(socket.id);

        socket.emit('auth', { msg: 'You are verified !!' }, (ack) => {
            console.log("res from client:", ack);
        });

        // callback("Access gurant !");
        socket.on("btnclick", (data, calback) => {
            console.log(data);
            calback("hn ya gayan !");
        })

    } else {
        // callback("Access denied !");
        socket.emit('auth', { msg: 'unvalid crediantial !!' }, (ack) => {
            console.log("res from client:", ack);


        });
        console.log(`disconnected ${name}`);

        socket.disconnect(true);
        return;


    }

    socket.on("disconnect", () => {
        console.log(`${name} discoonected having socket id ${socket.id}`);
    });






});

const Devices = [];
let TotalWidth = 0;
const MyArea = [];

io.of("/B").on("conncetion", (socket) => {
    Devices[socket.id] = socket.id;
    socket.on("newDevice", (data, calback) => {
        TotalWidth += data.myWidth;
        MyArea[socket.id] = data.myWidth;
        calback({
            position: Devices.length
        })

    });



    // socket.emit()
})




server.listen(process.env.PORT, () => console.log(`server run at http://localhost:${process.env.PORT}`));