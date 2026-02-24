import { NextFunction, Request, RequestHandler, Response } from 'express';

export const tryCatch = (handler: RequestHandler): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await handler(req, res, next);
        } catch (error: any) {
            console.error("Error in controller:", error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    };
};
export default tryCatch;