// we can also put all the common things like jwt_secret and db url herer and export it in 
// "DATABASE_URL" = postgresql://neondb_owner:npg_z1bkT6yrUSXw@ep-odd-sun-apll9ymk-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
// "JWT_SECRET" = Amit12345
// "PORT" = 3001

import dotenv from "dotenv";

dotenv.config();
export const JWT_SECRET = process.env.JWT_SECRET || "121312";