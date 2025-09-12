import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import cookieParser from 'cookie-parser';
import cors from 'cors';
import router from './routes/health.routes';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use(helmet());
app.use(mongoSanitize())
app.use(hpp()) // set security HTTP headers
app.use("/api", limiter); 
// morgan middleware
if(process.env.NODE_ENV === 'development'){
    app.use(morgan('dev'));
}
// apply to all requests
// body parser middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,  
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization","X-Requested-With", "Accept", "Origin", "Access-Control-Allow-Origin","device-remember-token"],
}));


app.use('/health',router);
app.use((req, res) => {
    res.status(404).json(
        {
            status: "error",
            message: "Route not found"
        }
    )});

// global error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        status: "error",
        message: "Something went wrong!",
        ...process.env.NODE_ENV === 'development' && { stack: err.stack }
    });
}
);
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});