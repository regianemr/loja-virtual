import bcrypt from "bcryptjs"
import { response } from "express"
import sendEmail from "../config/sendEmail.js"
import UserModel from "../models/user.model.js"
import generateAccessToken from "../utils/generatedAccessToken.js"
import generateRefreshToken from "../utils/generatedRefreshToken.js"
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
    const hashPassword = await bcrypt.hash(password, salt)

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

export async function verifyEmailController(req, res) {
  try {
    const {code} = req.body
    const user = await UserModel.findOne({_id: code})

    if(!user) {
      return res.status(400).json({
        message: "Código não encontrado!",
        error: true,
        success: false,
      })
    }

    const updateUser = await UserModel.findOne({ _id: code }, {   verify_email: true

    })
    return res.json({
      message: "Email verificado com sucesso!",
      success: true,
      error: false,
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    })
  }
}

export async function loginController(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: "Todos os campos são obrigatórios!",
        error: true,
        success: false,
      })
    }

    const user = await UserModel.findOne({email})

    if (!user) {
      return response.status(400).json({
        message: "Este usuário não existe",
        error: true,
        success: false
      })
    }

    if(user.status !== "Active") {
      return res.status(400).json({
        message: "Entrar em contato com o administrador!",
        error: true,
        success: false,
      })
    }

    const checkPassword = await bcrypt.compare(password, user.password)

    if(!checkPassword) {
      return res.status(400).json({
        message: "Senha incorreta, tente novamente!",
        error: true,
        success: false,
      })
    }

    const accessToken = await generateAccessToken(user._id)
    const refreshToken = await generateRefreshToken(user._id)

    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: "None",
    }

    res.cookie("accessToken", accessToken, cookieOptions)
    res.cookie("refreshToken", refreshToken, cookieOptions)

    return res.json({
      message: "Logado com sucesso!",
      error: false,
      success: true,
      data: {
        accessToken,
        refreshToken,
      }
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
}

export async function logoutController(req, res) {
  try {
    const userid = req.userId

    const cookieOptions = {
      httpOnly: true,
      secure: true,
      sameSite: "None"
    }

    res.clearCookie("accessToken", cookieOptions)
    res.clearCookie("refreshToken", cookieOptions)

    const removeRefreshToken = await UserModel.findByIdAndUpdate(userid, {refresh_token: ""})

    return res.json({
      message: "Saindo do sistema",
      error: false,
      success: true
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message || error,
      error: true,
      success: false
    })
  }
} 