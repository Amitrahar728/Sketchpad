import express from 'express';
import jwt from "jsonwebtoken";
import { JWT_SECRET } from '@repo/backend-common/config';
import { middleware } from "./middleware";
import bcrypt from "bcrypt";
import { CreateUserSchema, SigninSchema, CreateRoomSchema } from "@repo/common/types";

const app = express();

app.use(express.json());


app.post("/signup",(req , res) => { // promise void provide type security as express handlers dont return anything not response 
  const parseddata = CreateUserSchema.safeParse(req.body);

  if (!parseddata.success) { // here we checked whether data is correctly parsed by zod schema defined above

    res.status(400).json({
      msg: "Validation Failed",
      errors: parseddata.error.issues.map(err => err.message)
    });
    return;
  }

  const { name, email, password, phone } = parseddata.data; // fetches data from the given details 


  try {
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`; // checks for duplicate emails if there are any 

    if (existing.length > 0) {
      res.status(409).json({ msg: "User already exists with this email " });
      return;
    }
    const hashedpass = await bcrypt.hash(password, 5); // hash password with salt as 5 

    // inserts data inside the attached database as sql is imported from db.ts
    const newUser = await sql` 
            INSERT INTO users (name, email, password, phone)
            VALUES (${name}, ${email}, ${hashedpass}, ${phone})
            RETURNING id, name, email
        `;

    //just after sign up we return them a token so that they can login which work for 7 days


    res.status(201).json({
      msg: "Signup successful",
      user: {
        id: newUser[0].id,
        name: newUser[0].name,
        email: newUser[0].email
      }
    });
  }
  catch (e: unknown) {
    const error = e as Error

    console.error("Database Error:", error.message);

    res.status(500).json({
      msg: "User already exist or database error"
    });
  }
})

app.post("/signin" , (req, res)=> {
  const parseddata = SigninSchema.safeParse(req.body);

  if (!parseddata.success) { // here we checked whether data is correctly parsed by zod schema defined above
    res.status(400).json({
      msg: "Validation Failed",
      errors: parseddata.error.issues.map(err => err.message)
    });
    return;
  }
  try{
    const { email, password } = parseddata.data;
    const verified = await sql`SELECT id,password , name , email FROM users WHERE email = ${email}`

    if (verified.length <= 0) {
      res.status(400).json({ msg: " User doesn't exist first Sign up" });
      return;
    }

    const dcryptedpass = await bcrypt.compare(password, verified[0].password);
    if (dcryptedpass) {
      const token = jwt.sign(
        { id: verified[0].id },
        process.env.JWT_SECRET!,
        { expiresIn: '15m' }  // third argument is optional of expired in
      )
      res.json({
        msg: "Login successful",
        token,
        user: {
          id: verified[0].id,
          name: verified[0].name,
          email: verified[0].email
        }
      })
    }
    else{
      res.status(401).json({ msg: "Incorrect password" })
    }
  }
  catch (e: unknown) {
    const error = e as Error;
    console.error("Signin Error:", error.message);
    res.status(500).json({
      msg: "Internal server error"
    })
  }
})

app.post("/room" , middleware , (req,res) =>{
  const data = CreateRoomSchema.safeParse(req.body);
  if(!data.success){
    res.json({
      message:"Incorrect inputs"
    })
    return;
  }
  res.json({
    roomId: 123
  })
})

app.listen(3001);