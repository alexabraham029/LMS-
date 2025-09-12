export class ApiError extends Error {
    constructor(statusCode, message) {
        super();
        this.statusCode = statusCode;
        this.message = message;
    }
}


export const catchAsync=(fn) => (req, res, next) => {
    return (req, res, next)=>{
        fn(req, res, next).catch(next);
    }
}