import bcrypt from "bcryptjs"
import sendEmail from "../config/sendEmail.js"
import UserModel from "../models/user.model.js"
import verifyEmailTemplate from "../utils/verifyEmailTemplate.js"


export async function registerUserController(req, res) {
  try {
    const {name, email, password} = req.body
    if(!name || !email || !password) {
      return res.status(400).json({
        message: "Todos estes campos são obrigatórios",
        error: true, 
        success: false
      })
    }

    const user = await UserModel.findOne({email})

    if(user) {
      return res.json({
        message: "Email já existe!",
        error: true,
        success: false
      })
    }

    const salt = await bcrypt.genSalt(10)
    const hashPassword = await bcriptjs.hash(password, salt)

    const payload = {
      name,
      email,
      password: hashPassword
    }

    const newUser = await UserModel(payload)
    const save = await newUser.save()

    const VerifyEmailUrl = `${process.env.FRONTEND_URL}/verify-email?code=${save?._id}`

    const verifyEmail = await sendEmail({
      sendTo: email,
      subject: "Verifique seu email",
      html: verifyEmailTemplate({
        name,
        url: VerifyEmailUrl,
      })
    })

    return res.json({
      message: "Usuário cadastrado com sucesso!",
      error: false,
      success: true,
      data: save,
    })

  } catch (error) {
    return res.status(500).json({ 
      message: error.message || error,
      error: true,
      success: false
    })
  }
}