import jwt from "jsonwebtoken"

export const createAuthSession = (res, userId, statusCode=200, extras = {}) => {

    const token = jwt.sign(
        {
            id: userId
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    )

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })

    return res.status(statusCode).json({
        token,
        ...extras
    })

}