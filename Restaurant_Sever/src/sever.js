require('dotenv').config()
const express = require('express')
const apiroute = require('./routes/apiindex')
const db = require('./configs/connect')
const path = require('path');
const http = require('http');
const SocketService = require('./services/index');
const cors = require('cors');
const chatbot = require('./chatbot');

const app = express()
app.use(cors({
    // origin: process.env.FRONTEND_URL || ['http://localhost:3000', 'http://localhost:3001'],
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))
const server = http.createServer(app);
// Server-side
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')));
// connect database
db.conn;
// // apiRoutes
apiroute(app)
// Websocket
SocketService(server)

// Khởi tạo chatbot
setTimeout(async () => {
    try {
        console.log('Starting to initialize chatbot...');
        await chatbot.initChatbot();
        console.log('Chatbot initialized successfully');
    } catch (error) {
        console.error('Error initializing chatbot:', error);
    }
}, 5000); // Đợi 5 giây sau khi database và các service khác đã khởi động

server.listen(process.env.PORT_SEVER, () => {
    console.log(`Example app listening on port ${process.env.PORT_SEVER}`)
})