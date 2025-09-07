import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
// morgan middleware
if(process.env.NODE_ENV === 'development'){
    app.use(morgan('dev'));
}
// body parser middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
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