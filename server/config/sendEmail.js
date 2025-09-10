import dotenv from 'dotenv';
import { Resend } from 'resend';
dotenv.config()

if(!process.env.RESEND_API) {
  console.log('Esta chave do RESEND do email não está no arquivo .env!')
}

const resend = new Resend(process.env.RESEND_API);

const sendEmail = async ({sendTo, subject, html}) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Loja <onboarding@resend.dev>',
      to: sendTo,
      subject: subject,
      html: html,
    });

    if(error) {
      return console.error({error})
    }

    return data

  } catch (error) {
    console.log('Erro ao enviar email!', error)
  }

}

export default sendEmail

 