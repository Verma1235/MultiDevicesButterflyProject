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
app.use(express.static(path.join(__dirname, "public")));

// server 
const server = http.createServer(app);
const io = new Server(server); // socket server

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, 'butterfly.html'));
})

let Dev_Count = 0;
// map bidirectional
const Dev_id = [];
const Dev_no = [];
const Dev_prev = [];
let performed_dev = true;

io.of("/B").on("connection", (socket) => {

    console.log(socket.id);

    // new device request
    socket.on("newDevice", (data, calback) => {
        try {
            if (Dev_Count == 0) {
                ++Dev_Count;
                Dev_prev[Dev_Count] = null;
                Dev_id[Dev_Count] = socket.id;
                Dev_no[socket.id] = Dev_Count;
                calback({
                    status: "ok",
                    myId: Dev_id[Dev_Count],
                    myPosition: Dev_no[socket.id],
                    duration: process.env.DURATION,
                    path: process.env.IMGPATH
                });

            } else {
                ++Dev_Count;
                Dev_prev[Dev_Count] = Dev_id[Dev_Count - 1];
                Dev_id[Dev_Count] = socket.id;
                Dev_no[socket.id] = Dev_Count;
                calback({
                    status: "ok",
                    myId: Dev_id[Dev_Count],
                    myPosition: Dev_no[socket.id],
                    duration: process.env.DURATION,
                    path: process.env.IMGPATH
                });

                console.log(` Device no. ${Dev_no[socket.id]} connected with server`);

            }
            if (performed_dev == false) {
                try {
                    performed_dev = true
                    socket.broadcast.emit("yourTurn", { prev_turn: Dev_no[socket.id] - 1, current_turn: Dev_no[socket.id] }, (ack) => {
                        console.log(`Device no :${ Dev_no[socket.id]}  moved`);
                    });
                    socket.emit("yourTurn", { prev_turn: Dev_no[socket.id] - 1, current_turn: Dev_no[socket.id] }, (ack) => {
                        console.log(`Device no :${ Dev_no[socket.id]}  moved`);
                    });

                } catch (err) {
                    console.log('error at newDevice yourturn :', err);

                }



            }
        } catch (err) {
            console.log('error at newDevice :', err);
        }


    });

    socket.on("start", (data, calback) => {
        try {
            if (Dev_Count > data.no) {
                let nxt_id = Dev_id[data.no + 1];
                let nxt_dev_no = Dev_no[nxt_id];

                console.log(`Device no :${data.no}  moved`);

                socket.broadcast.emit("yourTurn", { prev_turn: data.no, current_turn: nxt_dev_no }, (ack) => {
                    console.log(`Device no :${nxt_dev_no} has moved`);
                });
                socket.emit("yourTurn", { prev_turn: data.no, current_turn: nxt_dev_no }, (ack) => {
                    console.log(`Device no :${data.no}  moved`);
                });
                calback("next scren triggered");
            } else {
                console.log(`All devices are covered !!`);
                performed_dev = false;

            }
        } catch (err) {
            console.log('error at start', err);
        }


    });

    socket.on("nextTurn", (data, calback) => {
        try {
            if (Dev_Count > data.no) {
                let nxt_id = Dev_id[data.no + 1];
                let nxt_dev_no = Dev_no[nxt_id];
                socket.broadcast.emit("yourTurn", { prev_turn: data.no, current_turn: nxt_dev_no }, (ack) => {
                    console.log(`Device no :${data.no}  moved`);
                });
                calback("next scren triggered");
            } else if (Dev_Count == data.no) {
                console.log(`All devices are covered !!`);
                performed_dev = false;

            }
        } catch (err) {
            console.log('error at nextTurn', err);
        }

    })
    // socket.on("disconnect", () => {

    //     --Dev_Count;

    // });


})





// server runs
server.listen(process.env.PORT, () => console.log(`server run at http://localhost:${process.env.PORT}`));
