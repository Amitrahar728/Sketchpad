import {z} from 'zod'
import dotenv from 'dotenv'
dotenv.config()

export const signupSchema = z.object({
    name: z.string().trim().min(3).max(100),
    email : z.string().trim().email().min(3).max(100),

    password: 
    z.string()
    .min(8, { message: "Length of your password is less than 8" })
    .max(20, { message: "Length of your password is more than 20" })
    .refine((pw) => /[A-Z]/.test(pw), { message: "No uppercase letter present" })
    .refine((pw) => /[a-z]/.test(pw), { message: "No lowercase letter present" })
    .refine((pw) => /[0-9]/.test(pw), { message: "No integer value present" })
    .refine((pw) => /[!@#$%^&*]/.test(pw), { message: "No special character present" }),

    phone : z.string().regex(/^[0-9]{10}$/, { message: "Invalid phone number" }).optional()
})


export const loginSchema = z.object({
    email : z.string().trim().email().min(3).max(100),

    password: z.string().min(1, { message: "Password is required" })
})


export const CreateRoomSchema = z.object({
    name: z.string().min(3).max(20),
})