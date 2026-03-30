import dotenv from "dotenv";
import connectDB from "./config/db.js";
import app from "./app.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

import http from "http";
import { initSocket } from "./socket.js";

dotenv.config();
connectDB();

// create server
const server = http.createServer(app);

//  initialize socket
initSocket(server);

// error middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
